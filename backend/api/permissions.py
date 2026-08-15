from rest_framework import permissions

class IsAdminUserRole(permissions.BasePermission):
    """
    Custom permission to only allow Admins / Operators to modify objects.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and 
            request.user.is_authenticated and 
            (request.user.role == 'admin' or request.user.is_staff or request.user.is_superuser)
        )


class IsBookingOwnerOrAdmin(permissions.BasePermission):
    """
    Permission check for booking access. Users can view/cancel their own bookings.
    """
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.role == 'admin' or request.user.is_staff or request.user.is_superuser:
            return True
        return obj.user == request.user
