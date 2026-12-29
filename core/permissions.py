"""
Two separate questions decide access:

1. What kind of person is asking? The classes below answer that.
2. Which rows belong to them? Each view's get_queryset answers that, so a
   record that is not yours looks exactly like one that does not exist.

Real-life version: a badge opens the records room, but you are still handed
only your own folder.
"""
from django.db.models import Q
from rest_framework.permissions import SAFE_METHODS, BasePermission

from .models import Patient


def is_admin(user):
    return user.is_authenticated and (user.role == 'ADMIN' or user.is_superuser)


def patients_for(user):
    """The patients this person may see."""
    if is_admin(user):
        return Patient.objects.all()
    if user.role == 'DOCTOR':
        return Patient.objects.filter(
            Q(appointments__doctor__user=user) | Q(prescriptions__doctor__user=user)).distinct()
    return Patient.objects.filter(user=user)


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return is_admin(request.user)


class AdminWritesOthersRead(BasePermission):
    def has_permission(self, request, view):
        return is_admin(request.user) or (request.user.is_authenticated and request.method in SAFE_METHODS)


class StaffWritePatientsRead(BasePermission):
    """Doctors and admins write medical records. Patients can only read them."""
    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and (
            request.method in SAFE_METHODS or is_admin(user) or user.role == 'DOCTOR')
