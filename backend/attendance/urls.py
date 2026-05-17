from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AnalyticsView,
    AttendanceLogViewSet,
    AttendanceViewSet,
    FaceDataViewSet,
    FaceRecognizeView,
    FaceRegisterView,
    NotificationViewSet,
    QRScanView,
    QRSessionViewSet,
    ReportExportView,
    StudentStatsView,
)

router = DefaultRouter()
router.register('records', AttendanceViewSet, basename='attendance')
router.register('face-data', FaceDataViewSet, basename='face-data')
router.register('qr-sessions', QRSessionViewSet, basename='qr-sessions')
router.register('notifications', NotificationViewSet, basename='notifications')
router.register('logs', AttendanceLogViewSet, basename='attendance-logs')

urlpatterns = [
    path('', include(router.urls)),
    path('face/register/', FaceRegisterView.as_view(), name='face-register'),
    path('face/recognize/', FaceRecognizeView.as_view(), name='face-recognize'),
    path('qr/scan/', QRScanView.as_view(), name='qr-scan'),
    path('analytics/', AnalyticsView.as_view(), name='analytics'),
    path('student-stats/', StudentStatsView.as_view(), name='student-stats'),
    path('reports/export/', ReportExportView.as_view(), name='report-export'),
]
