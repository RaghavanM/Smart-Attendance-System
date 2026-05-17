import base64
import csv

from django.http import FileResponse, HttpResponse
from django.utils import timezone
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdmin, IsAdminOrFaculty, IsStudent
from core.helpers import get_faculty_for_user
from core.models import Faculty, Student, Subject

from . import face_service
from .models import Attendance, AttendanceLog, FaceData, Notification, QRScan, QRSession
from .serializers import (
    AttendanceLogSerializer,
    AttendanceSerializer,
    BulkAttendanceSerializer,
    FaceDataSerializer,
    FaceRecognizeSerializer,
    FaceRegisterSerializer,
    NotificationSerializer,
    QRScanRequestSerializer,
    QRSessionSerializer,
)
from .services import (
    create_qr_session,
    generate_attendance_csv,
    generate_attendance_pdf,
    generate_qr_image,
    get_analytics_data,
    get_student_attendance_percentage,
    mark_attendance,
)


class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.select_related(
        'student__user', 'subject', 'faculty'
    ).all()
    serializer_class = AttendanceSerializer
    filterset_fields = ['subject', 'student', 'date', 'status', 'method']
    search_fields = ['student__student_id', 'student__user__first_name']
    ordering_fields = ['date', 'marked_at']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy', 'bulk_mark'):
            return [IsAdminOrFaculty()]
        return [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        qs = super().get_queryset()
        if user.role == 'student' and hasattr(user, 'student_profile'):
            return qs.filter(student=user.student_profile)
        if user.role == 'faculty' and hasattr(user, 'faculty_profile'):
            subject_ids = user.faculty_profile.subjects.values_list('id', flat=True)
            return qs.filter(subject_id__in=subject_ids)
        return qs

    @action(detail=False, methods=['post'], permission_classes=[IsAdminOrFaculty])
    def bulk_mark(self, request):
        serializer = BulkAttendanceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        subject = Subject.objects.get(id=serializer.validated_data['subject'])
        date = serializer.validated_data['date']
        try:
            faculty = get_faculty_for_user(request.user, subject=subject)
        except ValueError:
            faculty = None
        created_count = 0
        for record in serializer.validated_data['records']:
            student = Student.objects.get(id=record['student_id'])
            att, created = Attendance.objects.update_or_create(
                student=student,
                subject=subject,
                date=date,
                defaults={
                    'status': record.get('status', 'present'),
                    'method': Attendance.Method.MANUAL,
                    'faculty': faculty,
                },
            )
            if created:
                created_count += 1
        return Response({'detail': f'Marked attendance for {len(serializer.validated_data["records"])} students.', 'created': created_count})


class FaceRegisterView(APIView):
    permission_classes = [IsAdminOrFaculty]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = FaceRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        student = Student.objects.get(id=serializer.validated_data['student_id'])
        image = serializer.validated_data['image']

        import tempfile
        with tempfile.NamedTemporaryFile(suffix='.jpg', delete=False) as tmp:
            for chunk in image.chunks():
                tmp.write(chunk)
            tmp_path = tmp.name

        try:
            encoding = face_service.encode_face_from_image(tmp_path)
            face_data, _ = FaceData.objects.get_or_create(student=student)
            enc_path = f'face_encodings/{student.student_id}.pkl'
            from django.core.files.base import ContentFile
            import pickle
            face_data.encoding_file.save(enc_path, ContentFile(pickle.dumps(encoding)), save=False)
            face_data.sample_image = image
            face_data.is_trained = True
            face_data.save()
            AttendanceLog.objects.create(
                student=student,
                action='face_registered',
                details=f'Face registered for {student.student_id}',
                method='face',
            )
            return Response(FaceDataSerializer(face_data).data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class FaceRecognizeView(APIView):
    permission_classes = [IsAdminOrFaculty]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = FaceRecognizeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        subject = Subject.objects.get(id=serializer.validated_data['subject_id'])
        image = serializer.validated_data['image']

        try:
            faculty = get_faculty_for_user(request.user, subject=subject)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)

        image_bytes = image.read()
        if not image_bytes:
            return Response({'detail': 'Empty image received.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            face_results = face_service.detect_faces_in_frame(image_bytes)
        except Exception as e:
            return Response({
                'detail': str(e),
                'engine': face_service.face_engine_status(),
            }, status=status.HTTP_400_BAD_REQUEST)

        if not face_results:
            return Response({
                'detail': 'No faces detected. Ensure good lighting and face the camera.',
                'marked': [],
                'faces_detected': 0,
                'engine': face_service.face_engine_status(),
            })

        students = Student.objects.filter(subjects=subject)
        face_data_list = FaceData.objects.filter(
            student__in=students, is_trained=True
        ).select_related('student')

        known_encodings, student_ids = face_service.load_all_student_encodings(face_data_list)
        marked = []
        for _location, unknown_encoding in face_results:
            idx, distance = face_service.match_faces(known_encodings, unknown_encoding)
            if idx is not None:
                student = Student.objects.get(id=student_ids[idx])
                att, created = mark_attendance(
                    student, subject, faculty,
                    method=Attendance.Method.FACE,
                )
                AttendanceLog.objects.create(
                    student=student,
                    subject=subject,
                    action='face_recognized',
                    details=f'Matched with distance {distance:.3f}',
                    method='face',
                )
                marked.append({
                    'student_id': student.student_id,
                    'name': student.user.get_full_name(),
                    'created': created,
                    'status': att.status,
                })

        return Response({
            'marked': marked,
            'faces_detected': len(face_results),
            'engine': face_service.face_engine_status(),
            'detail': f'Marked {len(marked)} student(s).' if marked else 'Faces detected but no registered students matched.',
        })


class FaceDataViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = FaceData.objects.select_related('student__user')
    serializer_class = FaceDataSerializer
    permission_classes = [IsAdminOrFaculty]


class QRSessionViewSet(viewsets.ModelViewSet):
    queryset = QRSession.objects.select_related('subject', 'faculty')
    serializer_class = QRSessionSerializer
    permission_classes = [IsAdminOrFaculty]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'faculty' and hasattr(user, 'faculty_profile'):
            return self.queryset.filter(faculty=user.faculty_profile)
        return self.queryset

    def create(self, request, *args, **kwargs):
        subject_id = request.data.get('subject')
        if not subject_id:
            return Response({'detail': 'subject is required.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            subject = Subject.objects.get(id=subject_id)
        except Subject.DoesNotExist:
            return Response({'detail': 'Subject not found.'}, status=status.HTTP_404_NOT_FOUND)

        try:
            faculty = get_faculty_for_user(request.user, subject=subject)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)

        if request.user.role == 'faculty':
            if not faculty.subjects.filter(id=subject.id).exists():
                faculty.subjects.add(subject)

        session = create_qr_session(subject, faculty)
        buffer = generate_qr_image(session.session_id)
        qr_b64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        data = QRSessionSerializer(session).data
        data['qr_image'] = f'data:image/png;base64,{qr_b64}'
        return Response(data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get'])
    def qr_image(self, request, pk=None):
        session = self.get_object()
        buffer = generate_qr_image(session.session_id)
        return FileResponse(buffer, content_type='image/png', filename='qr.png')


class QRScanView(APIView):
    permission_classes = [IsStudent]

    def post(self, request):
        serializer = QRScanRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            session = QRSession.objects.get(
                session_id=serializer.validated_data['session_id'],
                is_active=True,
            )
        except QRSession.DoesNotExist:
            return Response({'detail': 'Invalid QR session.'}, status=status.HTTP_404_NOT_FOUND)

        if session.is_expired:
            session.is_active = False
            session.save()
            return Response({'detail': 'QR session has expired.'}, status=status.HTTP_400_BAD_REQUEST)

        student = request.user.student_profile
        if QRScan.objects.filter(session=session, student=student).exists():
            return Response({'detail': 'You have already marked attendance.'}, status=status.HTTP_400_BAD_REQUEST)

        QRScan.objects.create(session=session, student=student)
        att, created = mark_attendance(
            student, session.subject, session.faculty,
            method=Attendance.Method.QR,
        )
        return Response({
            'detail': 'Attendance marked successfully.',
            'attendance': AttendanceSerializer(att).data,
            'created': created,
        })


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        self.get_queryset().update(is_read=True)
        return Response({'detail': 'All notifications marked as read.'})


class AnalyticsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        department_id = request.query_params.get('department')
        subject_id = request.query_params.get('subject')
        data = get_analytics_data(department_id, subject_id)
        return Response(data)


class StudentStatsView(APIView):
    permission_classes = [IsStudent]

    def get(self, request):
        student = request.user.student_profile
        subjects = student.subjects.all()
        stats = []
        for subject in subjects:
            pct = get_student_attendance_percentage(student, subject)
            total = Attendance.objects.filter(student=student, subject=subject).count()
            present = Attendance.objects.filter(
                student=student, subject=subject, status=Attendance.Status.PRESENT
            ).count()
            stats.append({
                'subject': subject.name,
                'code': subject.code,
                'percentage': pct,
                'total_classes': total,
                'present': present,
            })
        overall = get_student_attendance_percentage(student)
        return Response({'overall_percentage': overall, 'subjects': stats})


class ReportExportView(APIView):
    permission_classes = [IsAdminOrFaculty]

    def get(self, request):
        qs = Attendance.objects.select_related('student__user', 'subject').all()
        subject_id = request.query_params.get('subject')
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        if subject_id:
            qs = qs.filter(subject_id=subject_id)
        if date_from:
            qs = qs.filter(date__gte=date_from)
        if date_to:
            qs = qs.filter(date__lte=date_to)
        if request.user.role == 'faculty':
            subject_ids = request.user.faculty_profile.subjects.values_list('id', flat=True)
            qs = qs.filter(subject_id__in=subject_ids)

        export_format = request.query_params.get('format', 'csv')
        records = list(qs[:5000])

        if export_format == 'pdf':
            buffer = generate_attendance_pdf(records)
            return FileResponse(buffer, as_attachment=True, filename='attendance_report.pdf', content_type='application/pdf')

        buffer = generate_attendance_csv(records)
        response = HttpResponse(buffer.getvalue(), content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="attendance_report.csv"'
        return response


class AttendanceLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AttendanceLog.objects.select_related('student', 'subject')
    serializer_class = AttendanceLogSerializer
    permission_classes = [IsAdminOrFaculty]
