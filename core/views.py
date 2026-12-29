from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from .models import Patient, Doctor, Appointment, Prescription, MedicalHistory, AuditLog
from .serializers import (
    AdminUserSerializer, UserSerializer, PatientSerializer, DoctorSerializer,
    AppointmentSerializer, PrescriptionSerializer,
    MedicalHistorySerializer, AuditLogSerializer
)
from .permissions import (
    AdminWritesOthersRead, IsAdmin, StaffWritePatientsRead, is_admin, patients_for
)

User = get_user_model()

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.order_by('id')
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        if self.action == 'login':
            return [permissions.AllowAny()]
        if self.action in ['create', 'destroy']:
            return [IsAdmin()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user, users = self.request.user, User.objects.order_by('id')
        return users if is_admin(user) else users.filter(pk=user.pk)

    def get_serializer_class(self):
        return AdminUserSerializer if is_admin(self.request.user) else UserSerializer

    @action(detail=False, methods=['post'])
    def login(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        try:
            user = User.objects.get(username=username)
            if user.is_active and user.check_password(password):
                refresh = RefreshToken.for_user(user)
                return Response({
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                    'user': UserSerializer(user).data
                })
        except User.DoesNotExist:
            pass
        
        return Response(
            {'error': 'Invalid credentials'},
            status=status.HTTP_401_UNAUTHORIZED
        )

    @action(detail=False, methods=['post'])
    def logout(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(status=status.HTTP_205_RESET_CONTENT)
        except Exception:
            return Response(status=status.HTTP_400_BAD_REQUEST)

class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    permission_classes = [StaffWritePatientsRead]

    def get_queryset(self):
        return patients_for(self.request.user).order_by('id')

    def perform_create(self, serializer):
        patient = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name='Patient',
            record_id=patient.id,
            changes=serializer.data,
            ip_address=self.request.META.get('REMOTE_ADDR')
        )

class DoctorViewSet(viewsets.ModelViewSet):
    queryset = Doctor.objects.order_by('id')
    serializer_class = DoctorSerializer
    permission_classes = [AdminWritesOthersRead]

    def perform_create(self, serializer):
        doctor = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name='Doctor',
            record_id=doctor.id,
            changes=serializer.data,
            ip_address=self.request.META.get('REMOTE_ADDR')
        )

class AppointmentViewSet(viewsets.ModelViewSet):
    queryset = Appointment.objects.all()
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user, rows = self.request.user, Appointment.objects.order_by('id')
        if is_admin(user):
            return rows
        if user.role == User.Role.DOCTOR:
            return rows.filter(doctor__user=user)
        return rows.filter(patient__user=user)

    def perform_create(self, serializer):
        appointment = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name='Appointment',
            record_id=appointment.id,
            changes=serializer.data,
            ip_address=self.request.META.get('REMOTE_ADDR')
        )

class PrescriptionViewSet(viewsets.ModelViewSet):
    queryset = Prescription.objects.all()
    serializer_class = PrescriptionSerializer
    permission_classes = [StaffWritePatientsRead]

    def get_queryset(self):
        user, rows = self.request.user, Prescription.objects.order_by('id')
        if is_admin(user):
            return rows
        if user.role == User.Role.DOCTOR:
            return rows.filter(doctor__user=user)
        return rows.filter(patient__user=user)

    def perform_create(self, serializer):
        prescription = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name='Prescription',
            record_id=prescription.id,
            changes=serializer.data,
            ip_address=self.request.META.get('REMOTE_ADDR')
        )

class MedicalHistoryViewSet(viewsets.ModelViewSet):
    queryset = MedicalHistory.objects.all()
    serializer_class = MedicalHistorySerializer
    permission_classes = [StaffWritePatientsRead]

    def get_queryset(self):
        return MedicalHistory.objects.filter(patient__in=patients_for(self.request.user)).order_by('id')

    def perform_create(self, serializer):
        medical_history = serializer.save()
        AuditLog.objects.create(
            user=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name='MedicalHistory',
            record_id=medical_history.id,
            changes=serializer.data,
            ip_address=self.request.META.get('REMOTE_ADDR')
        )

class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdmin]

    def get_queryset(self):
        queryset = AuditLog.objects.all()
        model_name = self.request.query_params.get('model_name', None)
        if model_name:
            queryset = queryset.filter(model_name=model_name)
        return queryset.order_by('-timestamp')
