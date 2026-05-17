from django.utils import timezone
from rest_framework import serializers

from core.models import Student
from core.serializers import StudentSerializer, SubjectSerializer

from .models import Attendance, AttendanceLog, FaceData, Notification, QRScan, QRSession


class AttendanceSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.get_full_name', read_only=True)
    student_id = serializers.CharField(source='student.student_id', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    subject_code = serializers.CharField(source='subject.code', read_only=True)

    class Meta:
        model = Attendance
        fields = '__all__'
        read_only_fields = ('marked_at',)


class BulkAttendanceSerializer(serializers.Serializer):
    subject = serializers.IntegerField()
    date = serializers.DateField(default=timezone.now().date)
    records = serializers.ListField(
        child=serializers.DictField(),
        help_text='List of {student_id, status}',
    )


class FaceDataSerializer(serializers.ModelSerializer):
    student_detail = StudentSerializer(source='student', read_only=True)

    class Meta:
        model = FaceData
        fields = '__all__'
        read_only_fields = ('encoding_file', 'is_trained', 'registered_at', 'updated_at')


class FaceRegisterSerializer(serializers.Serializer):
    student_id = serializers.IntegerField()
    image = serializers.ImageField()


class FaceRecognizeSerializer(serializers.Serializer):
    subject_id = serializers.IntegerField()
    image = serializers.ImageField()


class QRSessionSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    is_expired = serializers.BooleanField(read_only=True)

    class Meta:
        model = QRSession
        fields = '__all__'
        read_only_fields = ('session_id', 'expires_at', 'created_at')


class QRScanSerializer(serializers.ModelSerializer):
    class Meta:
        model = QRScan
        fields = '__all__'
        read_only_fields = ('scanned_at',)


class QRScanRequestSerializer(serializers.Serializer):
    session_id = serializers.UUIDField()


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'
        read_only_fields = ('created_at',)


class AttendanceLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AttendanceLog
        fields = '__all__'
