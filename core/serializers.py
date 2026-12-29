from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Patient, Doctor, Appointment, Prescription, MedicalHistory, AuditLog
from .permissions import is_admin, patients_for

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone_number', 'address')
        read_only_fields = ('id', 'role')  # nobody chooses their own role


class AdminUserSerializer(UserSerializer):
    """Only administrators get this one, so only they can change a role."""
    class Meta(UserSerializer.Meta):
        read_only_fields = ('id',)


class OwnRecordsMixin:
    """Refuse to attach a record to a patient or doctor the sender has no claim to."""
    def validate_patient_id(self, patient):
        if not patients_for(self.context['request'].user).filter(pk=patient.pk).exists():
            raise serializers.ValidationError('You do not have access to this patient.')
        return patient

    def validate_doctor_id(self, doctor):
        user = self.context['request'].user
        if user.role == 'DOCTOR' and not is_admin(user) and doctor.user != user:
            raise serializers.ValidationError('Doctors can only create records in their own name.')
        return doctor


class PatientSerializer(serializers.ModelSerializer):
    user = UserSerializer()

    class Meta:
        model = Patient
        fields = ('id', 'user', 'date_of_birth', 'blood_type', 'emergency_contact', 
                 'insurance_info', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

    def create(self, validated_data):
        user_data = validated_data.pop('user')
        user = User.objects.create(**user_data, role=User.Role.PATIENT)
        patient = Patient.objects.create(user=user, **validated_data)
        return patient

class DoctorSerializer(serializers.ModelSerializer):
    user = UserSerializer()

    class Meta:
        model = Doctor
        fields = ('id', 'user', 'specialization', 'license_number', 
                 'years_of_experience', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

    def create(self, validated_data):
        user_data = validated_data.pop('user')
        user = User.objects.create(**user_data, role=User.Role.DOCTOR)
        doctor = Doctor.objects.create(user=user, **validated_data)
        return doctor

    def to_representation(self, doctor):
        data = super().to_representation(doctor)
        request = self.context.get('request')
        if not request or not (is_admin(request.user) or doctor.user == request.user):
            data['user'] = {k: data['user'][k] for k in ('id', 'first_name', 'last_name')}
        return data

class AppointmentSerializer(OwnRecordsMixin, serializers.ModelSerializer):
    patient = PatientSerializer(read_only=True)
    doctor = DoctorSerializer(read_only=True)
    patient_id = serializers.PrimaryKeyRelatedField(
        queryset=Patient.objects.all(), 
        source='patient', 
        write_only=True
    )
    doctor_id = serializers.PrimaryKeyRelatedField(
        queryset=Doctor.objects.all(), 
        source='doctor', 
        write_only=True
    )

    class Meta:
        model = Appointment
        fields = ('id', 'patient', 'doctor', 'patient_id', 'doctor_id', 
                 'date_time', 'status', 'reason', 'notes', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

class PrescriptionSerializer(OwnRecordsMixin, serializers.ModelSerializer):
    patient = PatientSerializer(read_only=True)
    doctor = DoctorSerializer(read_only=True)
    patient_id = serializers.PrimaryKeyRelatedField(
        queryset=Patient.objects.all(), 
        source='patient', 
        write_only=True
    )
    doctor_id = serializers.PrimaryKeyRelatedField(
        queryset=Doctor.objects.all(), 
        source='doctor', 
        write_only=True
    )

    class Meta:
        model = Prescription
        fields = ('id', 'patient', 'doctor', 'patient_id', 'doctor_id',
                 'medication_name', 'dosage', 'frequency', 'start_date',
                 'end_date', 'notes', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

class MedicalHistorySerializer(OwnRecordsMixin, serializers.ModelSerializer):
    patient = PatientSerializer(read_only=True)
    patient_id = serializers.PrimaryKeyRelatedField(
        queryset=Patient.objects.all(), 
        source='patient', 
        write_only=True
    )

    class Meta:
        model = MedicalHistory
        fields = ('id', 'patient', 'patient_id', 'condition', 'diagnosis_date',
                 'treatment', 'status', 'notes', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

class AuditLogSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = AuditLog
        fields = ('id', 'user', 'action', 'model_name', 'record_id',
                 'changes', 'ip_address', 'timestamp')
        read_only_fields = ('id', 'timestamp')
