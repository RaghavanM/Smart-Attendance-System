from rest_framework import generics, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsAdmin, IsAdminOrFaculty

from .models import Department, Faculty, FacultySubjectAssignment, Student, Subject
from .serializers import (
    DepartmentSerializer,
    FacultyCreateSerializer,
    FacultySerializer,
    FacultySubjectAssignmentSerializer,
    StudentCreateSerializer,
    StudentSerializer,
    SubjectSerializer,
)


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [IsAdmin]
    search_fields = ['name', 'code']


class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.select_related('department').all()
    serializer_class = SubjectSerializer
    permission_classes = [IsAdminOrFaculty]
    filterset_fields = ['department', 'semester']
    search_fields = ['name', 'code']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdmin()]
        return super().get_permissions()


class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.select_related('user', 'department').prefetch_related('subjects')
    filterset_fields = ['department', 'semester']
    search_fields = ['student_id', 'user__username', 'user__first_name', 'user__last_name']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdmin()]
        return [IsAdminOrFaculty()]

    def get_queryset(self):
        qs = super().get_queryset()
        subject_id = self.request.query_params.get('subject')
        if subject_id:
            qs = qs.filter(subjects__id=subject_id)
        user = self.request.user
        if user.role == 'faculty' and hasattr(user, 'faculty_profile'):
            faculty_subject_ids = user.faculty_profile.subjects.values_list('id', flat=True)
            qs = qs.filter(subjects__in=faculty_subject_ids).distinct()
        return qs

    def get_serializer_class(self):
        if self.action == 'create':
            return StudentCreateSerializer
        return StudentSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        student = serializer.save()
        return Response(StudentSerializer(student).data, status=201)


class FacultyViewSet(viewsets.ModelViewSet):
    queryset = Faculty.objects.select_related('user', 'department').prefetch_related('subjects')
    permission_classes = [IsAdmin]
    filterset_fields = ['department']
    search_fields = ['employee_id', 'user__username', 'user__first_name']

    def get_serializer_class(self):
        if self.action == 'create':
            return FacultyCreateSerializer
        return FacultySerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        faculty = serializer.save()
        return Response(FacultySerializer(faculty).data, status=201)


class FacultySubjectAssignmentViewSet(viewsets.ModelViewSet):
    queryset = FacultySubjectAssignment.objects.select_related('faculty', 'subject')
    serializer_class = FacultySubjectAssignmentSerializer
    permission_classes = [IsAdmin]


class MyProfileView(generics.RetrieveAPIView):
    """Student or faculty profile based on role."""
    permission_classes = [IsAdminOrFaculty]

    def get(self, request):
        user = request.user
        if user.role == 'student' and hasattr(user, 'student_profile'):
            return Response(StudentSerializer(user.student_profile).data)
        if user.role == 'faculty' and hasattr(user, 'faculty_profile'):
            return Response(FacultySerializer(user.faculty_profile).data)
        return Response({'detail': 'Profile not found.'}, status=404)
