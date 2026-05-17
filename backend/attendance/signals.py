from django.conf import settings
from django.db.models import Count, Q
from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import Attendance, Notification


@receiver(post_save, sender=Attendance)
def check_low_attendance(sender, instance, created, **kwargs):
    if not created:
        return
    student = instance.student
    total = Attendance.objects.filter(student=student, subject=instance.subject).count()
    present = Attendance.objects.filter(
        student=student,
        subject=instance.subject,
        status=Attendance.Status.PRESENT,
    ).count()
    if total < 5:
        return
    percentage = (present / total) * 100
    threshold = settings.ATTENDANCE_WARNING_THRESHOLD
    if percentage < threshold:
        Notification.objects.get_or_create(
            user=student.user,
            title='Low Attendance Alert',
            message=(
                f'Your attendance in {instance.subject.name} is {percentage:.1f}%. '
                f'Please maintain at least {threshold}%.'
            ),
            notification_type=Notification.NotificationType.WARNING,
            defaults={'is_read': False},
        )
