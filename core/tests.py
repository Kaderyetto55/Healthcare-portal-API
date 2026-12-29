"""
Can someone see or change health records that are not theirs?

Each test logs in as one kind of person and tries every door. All the people
and records are invented.
"""
from datetime import date

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Appointment, AuditLog, Doctor, MedicalHistory, Patient, Prescription

User = get_user_model()
RECORDS = ["patients", "appointments", "prescriptions", "medical-history"]
PASSWORD = "a-long-test-password"


class AccessTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user("admin", password=PASSWORD, role="ADMIN", is_staff=True)
        self.doctor, self.other_doctor = self.make_doctor("doctor_a"), self.make_doctor("doctor_b")
        self.patient, self.other = self.make_patient("patient_a"), self.make_patient("patient_b")
        self.mine = self.make_records(self.patient, self.doctor)
        self.theirs = self.make_records(self.other, self.other_doctor)

    def make_doctor(self, name):
        user = User.objects.create_user(name, password=PASSWORD, role="DOCTOR", first_name=name,
                                        address="1 Private Road", phone_number="555-0100")
        return Doctor.objects.create(user=user, specialization="General", license_number=name)

    def make_patient(self, name):
        user = User.objects.create_user(name, password=PASSWORD, role="PATIENT", address="2 Private Road")
        return Patient.objects.create(user=user, date_of_birth=date(1990, 1, 1), insurance_info="INS-1")

    def make_records(self, patient, doctor):
        today = date(2026, 1, 1)
        return {
            "patients": patient,
            "appointments": Appointment.objects.create(patient=patient, doctor=doctor,
                                                       date_time=timezone.now(), reason="Checkup"),
            "prescriptions": Prescription.objects.create(patient=patient, doctor=doctor, medication_name="Example",
                                                         dosage="1", frequency="daily", start_date=today, end_date=today),
            "medical-history": MedicalHistory.objects.create(patient=patient, condition="Example",
                                                             diagnosis_date=today, treatment="Rest", status="Active"),
        }

    def ids(self, path):
        response = self.client.get(f"/api/{path}/")
        self.assertEqual(response.status_code, 200, path)
        return {row["id"] for row in response.data["results"]}

    def appointment(self, patient, doctor):
        return {"patient_id": patient.id, "doctor_id": doctor.id, "date_time": "2026-05-01T09:00:00Z", "reason": "Visit"}

    # Logged-out visitors
    def test_a_logged_out_visitor_sees_nothing(self):
        self.client.raise_request_exception = False
        for path in RECORDS + ["users", "doctors", "audit-logs"]:
            with self.subTest(path):
                self.assertEqual(self.client.get(f"/api/{path}/").status_code, 401)
        for path in RECORDS:
            with self.subTest(f"one of {path}"):
                self.assertEqual(self.client.get(f"/api/{path}/{self.mine[path].id}/").status_code, 401)

    def test_a_logged_out_visitor_cannot_create_a_patient(self):
        self.client.raise_request_exception = False
        response = self.client.post("/api/patients/", {"user": {"username": "x"}, "date_of_birth": "1990-01-01"}, format="json")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(Patient.objects.count(), 2)

    # Patients
    def test_a_patient_sees_only_their_own_records(self):
        self.client.force_authenticate(self.patient.user)
        for path in RECORDS:
            with self.subTest(path):
                self.assertEqual(self.ids(path), {self.mine[path].id})
                self.assertEqual(self.client.get(f"/api/{path}/{self.theirs[path].id}/").status_code, 404)

    def test_a_patient_cannot_list_other_users(self):
        self.client.force_authenticate(self.patient.user)
        self.assertEqual(self.ids("users"), {self.patient.user.id})

    def test_a_patient_cannot_make_themselves_admin(self):
        self.client.force_authenticate(self.patient.user)
        self.client.patch(f"/api/users/{self.patient.user.id}/", {"role": "ADMIN", "phone_number": "555-0199"})
        self.patient.user.refresh_from_db()
        self.assertEqual(self.patient.user.role, "PATIENT")
        self.assertEqual(self.patient.user.phone_number, "555-0199")   # ordinary edits still work

    def test_a_patient_cannot_edit_someone_else(self):
        self.client.force_authenticate(self.patient.user)
        response = self.client.patch(f"/api/users/{self.other.user.id}/", {"email": "taken@example.com"})
        self.assertEqual(response.status_code, 404)

    def test_a_patient_cannot_write_medical_records(self):
        self.client.force_authenticate(self.patient.user)
        for path, change in (("prescriptions", {"dosage": "100"}), ("medical-history", {"status": "Resolved"})):
            with self.subTest(path):
                self.assertEqual(self.client.patch(f"/api/{path}/{self.mine[path].id}/", change).status_code, 403)
                self.assertEqual(self.client.delete(f"/api/{path}/{self.mine[path].id}/").status_code, 403)

    def test_a_patient_books_only_for_themselves(self):
        self.client.force_authenticate(self.patient.user)
        ok = self.client.post("/api/appointments/", self.appointment(self.patient, self.doctor))
        self.assertEqual(ok.status_code, 201)
        bad = self.client.post("/api/appointments/", self.appointment(self.other, self.doctor))
        self.assertEqual(bad.status_code, 400)

    def test_a_patient_sees_a_doctors_name_but_not_home_details(self):
        self.client.force_authenticate(self.patient.user)
        for user in (self.client.get("/api/doctors/").data["results"][0]["user"],
                     self.client.get("/api/appointments/").data["results"][0]["doctor"]["user"]):
            self.assertIn("first_name", user)
            for private in ("address", "phone_number", "email", "username"):
                self.assertNotIn(private, user)

    def test_a_patient_cannot_add_or_edit_doctors(self):
        self.client.force_authenticate(self.patient.user)
        self.assertEqual(self.client.patch(f"/api/doctors/{self.doctor.id}/", {"specialization": "None"}).status_code, 403)
        self.assertEqual(self.client.delete(f"/api/doctors/{self.doctor.id}/").status_code, 403)

    # Doctors
    def test_a_doctor_sees_only_their_own_patients(self):
        self.client.force_authenticate(self.doctor.user)
        for path in RECORDS:
            with self.subTest(path):
                self.assertEqual(self.ids(path), {self.mine[path].id})
                self.assertEqual(self.client.get(f"/api/{path}/{self.theirs[path].id}/").status_code, 404)

    def test_a_doctor_writes_records_only_for_their_own_patients(self):
        self.client.force_authenticate(self.doctor.user)
        record = {"condition": "Cold", "diagnosis_date": "2026-01-01", "treatment": "Rest", "status": "Active"}
        self.assertEqual(self.client.post("/api/medical-history/", {**record, "patient_id": self.patient.id}).status_code, 201)
        self.assertEqual(self.client.post("/api/medical-history/", {**record, "patient_id": self.other.id}).status_code, 400)

    def test_a_doctor_cannot_prescribe_as_another_doctor(self):
        self.client.force_authenticate(self.doctor.user)
        response = self.client.patch(f"/api/prescriptions/{self.mine['prescriptions'].id}/", {"doctor_id": self.other_doctor.id})
        self.assertEqual(response.status_code, 400)

    # Administrators, login and the audit log
    def test_an_admin_sees_everything_and_can_change_roles(self):
        self.client.force_authenticate(self.admin)
        for path in RECORDS:
            self.assertEqual(self.ids(path), {self.mine[path].id, self.theirs[path].id})
        self.client.patch(f"/api/users/{self.other.user.id}/", {"role": "DOCTOR"})
        self.other.user.refresh_from_db()
        self.assertEqual(self.other.user.role, "DOCTOR")

    def test_only_an_admin_reads_the_audit_log(self):
        for user, status in ((self.patient.user, 403), (self.doctor.user, 403), (self.admin, 200)):
            self.client.force_authenticate(user)
            self.assertEqual(self.client.get("/api/audit-logs/").status_code, status)

    def test_creating_a_record_is_logged(self):
        self.client.force_authenticate(self.patient.user)
        self.client.post("/api/appointments/", self.appointment(self.patient, self.doctor))
        entry = AuditLog.objects.get()
        self.assertEqual((entry.user, entry.action, entry.model_name), (self.patient.user, "CREATE", "Appointment"))

    def test_login_works_and_logout_ends_the_session(self):
        login = self.client.post("/api/users/login/", {"username": "patient_a", "password": PASSWORD})
        self.assertEqual(login.status_code, 200)
        self.assertEqual(self.client.post("/api/users/login/", {"username": "patient_a", "password": "no"}).status_code, 401)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        self.assertEqual(self.ids("patients"), {self.patient.id})
        self.assertEqual(self.client.post("/api/users/logout/", {"refresh": login.data["refresh"]}).status_code, 205)
        self.client.credentials()
        self.assertEqual(self.client.post("/api/token/refresh/", {"refresh": login.data["refresh"]}).status_code, 401)
