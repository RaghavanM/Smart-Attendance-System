import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone

from core.models import Faculty, Student, Subject


class Attendance(models.Model):
    class Status(models.TextChoices):
        PRESENT = 'present', 'Present'
        ABSENT = 'absent', 'Absent'
        LATE = 'late', 'Late'

    class Method(models.TextChoices):
        MANUAL = 'manual', 'Manual'
        FACE = 'face', 'Face Recognition'
        QR = 'qr', 'QR Code'

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='attendance_records')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='attendance_records')
    faculty = models.ForeignKey(Faculty, on_delete=models.SET_NULL, null=True, blank=True)
    date = models.DateField(default=timezone.now)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PRESENT)
    method = models.CharField(max_length=20, choices=Method.choices, default=Method.MANUAL)
    marked_at = models.DateTimeField(auto_now_add=True)
    remarks = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ['-date', '-marked_at']
        unique_together = ('student', 'subject', 'date')
        verbose_name_plural = 'Attendance records'

    def __str__(self):
        return f'{self.student} - {self.subject} - {self.date}'


class FaceData(models.Model):
    student = models.OneToOneField(Student, on_delete=models.CASCADE, related_name='face_data')
    encoding_file = models.FileField(upload_to='face_encodings/')
    sample_image = models.ImageField(upload_to='face_samples/', blank=True, null=True)
    is_trained = models.BooleanField(default=False)
    registered_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'Face data for {self.student}'


class QRSession(models.Model):
    session_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='qr_sessions')
    faculty = models.ForeignKey(Faculty, on_delete=models.CASCADE)
    expires_at = models.DateTimeField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    @property
    def is_expired(self):
        return timezone.now() > self.expires_at

    def __str__(self):
        return f'QR Session {self.session_id}'


class QRScan(models.Model):
    session = models.ForeignKey(QRSession, on_delete=models.CASCADE, related_name='scans')
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    scanned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('session', 'student')

    def __str__(self):
        return f'{self.student} scanned {self.session}'


class Notification(models.Model):
    class NotificationType(models.TextChoices):
        ATTENDANCE = 'attendance', 'Attendance'
        WARNING = 'warning', 'Warning'
        INFO = 'info', 'Info'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=20, choices=NotificationType.choices, default=NotificationType.INFO)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class AttendanceLog(models.Model):
    """Audit log for face recognition and automated attendance."""
    student = models.ForeignKey(Student, on_delete=models.CASCADE, null=True, blank=True)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, null=True, blank=True)
    action = models.CharField(max_length=100)
    details = models.TextField(blank=True)
    method = models.CharField(max_length=20, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
