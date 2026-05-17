from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    DepartmentViewSet,
    FacultySubjectAssignmentViewSet,
    FacultyViewSet,
    MyProfileView,
    StudentViewSet,
    SubjectViewSet,
)

router = DefaultRouter()
router.register('departments', DepartmentViewSet)
router.register('subjects', SubjectViewSet)
router.register('students', StudentViewSet)
router.register('faculty', FacultyViewSet)
router.register('faculty-assignments', FacultySubjectAssignmentViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('my-profile/', MyProfileView.as_view(), name='my_profile'),
]
