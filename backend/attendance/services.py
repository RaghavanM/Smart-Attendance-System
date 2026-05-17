import io
from datetime import timedelta

import qrcode
from django.conf import settings
from django.db.models import Count, Q
from django.utils import timezone
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from core.models import Student

from .models import Attendance, Notification, QRSession


def create_qr_session(subject, faculty):
    expires_at = timezone.now() + timedelta(minutes=settings.QR_SESSION_EXPIRY_MINUTES)
    return QRSession.objects.create(
        subject=subject,
        faculty=faculty,
        expires_at=expires_at,
    )


def generate_qr_image(session_id):
    qr = qrcode.QRCode(version=1, box_size=10, border=4)
    qr.add_data(str(session_id))
    qr.make(fit=True)
    img = qr.make_image(fill_color='#1e3a8a', back_color='white')
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    buffer.seek(0)
    return buffer


def mark_attendance(student, subject, faculty=None, method=Attendance.Method.MANUAL, status=Attendance.Status.PRESENT):
    today = timezone.now().date()
    attendance, created = Attendance.objects.get_or_create(
        student=student,
        subject=subject,
        date=today,
        defaults={
            'faculty': faculty,
            'status': status,
            'method': method,
        },
    )
    if not created and attendance.status != status:
        attendance.status = status
        attendance.method = method
        attendance.save()
    return attendance, created


def get_student_attendance_percentage(student, subject=None):
    qs = Attendance.objects.filter(student=student)
    if subject:
        qs = qs.filter(subject=subject)
    total = qs.count()
    if total == 0:
        return 0.0
    present = qs.filter(status=Attendance.Status.PRESENT).count()
    return round((present / total) * 100, 2)


def get_analytics_data(department_id=None, subject_id=None):
    qs = Attendance.objects.all()
    if department_id:
        qs = qs.filter(student__department_id=department_id)
    if subject_id:
        qs = qs.filter(subject_id=subject_id)

    total = qs.count()
    present = qs.filter(status=Attendance.Status.PRESENT).count()
    absent = qs.filter(status=Attendance.Status.ABSENT).count()
    late = qs.filter(status=Attendance.Status.LATE).count()

    from django.db.models.functions import TruncMonth
    monthly = (
        qs.annotate(month=TruncMonth('date'))
        .values('month')
        .annotate(
            total=Count('id'),
            present=Count('id', filter=Q(status=Attendance.Status.PRESENT)),
        )
        .order_by('month')
    )
    monthly_list = [
        {
            'month': item['month'].strftime('%Y-%m') if item['month'] else '',
            'total': item['total'],
            'present': item['present'],
        }
        for item in monthly
    ]

    by_department = (
        qs.values('student__department__name')
        .annotate(
            total=Count('id'),
            present=Count('id', filter=Q(status=Attendance.Status.PRESENT)),
        )
        .order_by('student__department__name')
    )

    by_subject = (
        qs.values('subject__name', 'subject__code')
        .annotate(
            total=Count('id'),
            present=Count('id', filter=Q(status=Attendance.Status.PRESENT)),
        )
        .order_by('subject__name')
    )

    low_attendance_students = []
    students = Student.objects.select_related('user', 'department')
    if department_id:
        students = students.filter(department_id=department_id)
    threshold = settings.ATTENDANCE_WARNING_THRESHOLD
    for student in students:
        pct = get_student_attendance_percentage(student, subject_id and qs.first().subject if subject_id and qs.exists() else None)
        if subject_id:
            from core.models import Subject
            subj = Subject.objects.get(id=subject_id)
            pct = get_student_attendance_percentage(student, subj)
        else:
            pct = get_student_attendance_percentage(student)
        if pct < threshold and pct > 0:
            low_attendance_students.append({
                'student_id': student.student_id,
                'name': student.user.get_full_name(),
                'percentage': pct,
            })

    return {
        'summary': {
            'total': total,
            'present': present,
            'absent': absent,
            'late': late,
            'overall_percentage': round((present / total) * 100, 2) if total else 0,
        },
        'monthly_trends': monthly_list,
        'by_department': [
            {
                'department': d['student__department__name'] or 'Unassigned',
                'total': d['total'],
                'present': d['present'],
                'percentage': round((d['present'] / d['total']) * 100, 2) if d['total'] else 0,
            }
            for d in by_department
        ],
        'by_subject': [
            {
                'subject': d['subject__name'],
                'code': d['subject__code'],
                'total': d['total'],
                'present': d['present'],
                'percentage': round((d['present'] / d['total']) * 100, 2) if d['total'] else 0,
            }
            for d in by_subject
        ],
        'low_attendance_alerts': low_attendance_students[:20],
    }


def generate_attendance_pdf(attendance_records, title='Attendance Report'):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    elements = [Paragraph(title, styles['Title']), Spacer(1, 12)]

    data = [['Student ID', 'Name', 'Subject', 'Date', 'Status', 'Method']]
    for rec in attendance_records:
        data.append([
            rec.student.student_id,
            rec.student.user.get_full_name(),
            rec.subject.name,
            str(rec.date),
            rec.status,
            rec.method,
        ])

    table = Table(data, repeatRows=1)
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e3a8a')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f8fafc')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
    ]))
    elements.append(table)
    doc.build(elements)
    buffer.seek(0)
    return buffer


def generate_attendance_csv(attendance_records):
    import csv
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(['Student ID', 'Name', 'Subject', 'Date', 'Status', 'Method'])
    for rec in attendance_records:
        writer.writerow([
            rec.student.student_id,
            rec.student.user.get_full_name(),
            rec.subject.name,
            rec.date,
            rec.status,
            rec.method,
        ])
    buffer.seek(0)
    return buffer
