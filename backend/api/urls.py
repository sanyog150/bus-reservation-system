from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import (
    RegisterView, UserProfileView, BusViewSet, RouteViewSet,
    ScheduleViewSet, BookingViewSet, download_ticket_pdf,
    admin_dashboard_stats
)

router = DefaultRouter()
router.register(r'buses', BusViewSet, basename='bus')
router.register(r'routes', RouteViewSet, basename='route')
router.register(r'schedules', ScheduleViewSet, basename='schedule')
router.register(r'bookings', BookingViewSet, basename='booking')

urlpatterns = [
    # Auth endpoints
    path('auth/register/', RegisterView.as_view(), name='auth_register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/profile/', UserProfileView.as_view(), name='auth_profile'),

    # Ticket Download & Admin Dashboard
    path('tickets/<int:booking_id>/download/', download_ticket_pdf, name='ticket_download'),
    path('admin/dashboard/', admin_dashboard_stats, name='admin_dashboard'),

    # Router ViewSets
    path('', include(router.urls)),
]
