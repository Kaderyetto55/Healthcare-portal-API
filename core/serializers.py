from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Patient, Doctor, Appointment, Prescription, MedicalHistory, AuditLog

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone_number', 'address')
        read_only_fields = ('id',)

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

class AppointmentSerializer(serializers.ModelSerializer):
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

class PrescriptionSerializer(serializers.ModelSerializer):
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

class MedicalHistorySerializer(serializers.ModelSerializer):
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