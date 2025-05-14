from rest_framework import permissions

class IsAdminOrDoctor(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (
            request.user.role == 'ADMIN' or request.user.role == 'DOCTOR'
        )

class IsAdminOrDoctorOrSelf(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        # Admin can do anything
        if request.user.role == 'ADMIN':
            return True

        # Doctor can access their own records and their patients' records
        if request.user.role == 'DOCTOR':
            if hasattr(obj, 'doctor'):
                return obj.doctor.user == request.user
            if hasattr(obj, 'patient'):
                return obj.patient.doctor_set.filter(user=request.user).exists()

        # Patient can only access their own records
        if request.user.role == 'PATIENT':
            if hasattr(obj, 'user'):
                return obj.user == request.user
            if hasattr(obj, 'patient'):
                return obj.patient.user == request.user

        return False 