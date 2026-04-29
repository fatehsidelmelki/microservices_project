from rest_framework.permissions import BasePermission

class IsTechnician(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_staff

class IsClient(BasePermission):
    def has_permission(self, request, view):
        return request.user and not request.user.is_staff

class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_superuser