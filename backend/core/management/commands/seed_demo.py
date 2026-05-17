from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from core.models import Department, Faculty, Student, Subject
from attendance.models import Attendance
from datetime import timedelta
from django.utils import timezone
import random

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed demo data for Smart Attendance System'

    def handle(self, *args, **options):
        if User.objects.filter(username='admin').exists():
            self.stdout.write('Demo data already exists. Skipping.')
            return

        admin = User.objects.create_superuser(
            username='admin', email='admin@college.edu', password='admin123',
            first_name='System', last_name='Admin', role=User.Role.ADMIN,
        )

        dept_cs, _ = Department.objects.get_or_create(
            name='Computer Science', code='CS',
            defaults={'description': 'Department of Computer Science'},
        )
        dept_ec, _ = Department.objects.get_or_create(
            name='Electronics', code='EC',
            defaults={'description': 'Department of Electronics'},
        )

        sub1, _ = Subject.objects.get_or_create(
            code='CS101', defaults={'name': 'Data Structures', 'department': dept_cs, 'credits': 4, 'semester': 3},
        )
        sub2, _ = Subject.objects.get_or_create(
            code='CS201', defaults={'name': 'Database Systems', 'department': dept_cs, 'credits': 3, 'semester': 4},
        )
        sub3, _ = Subject.objects.get_or_create(
            code='EC101', defaults={'name': 'Digital Electronics', 'department': dept_ec, 'credits': 3, 'semester': 2},
        )

        faculty_user = User.objects.create_user(
            username='faculty1', email='faculty@college.edu', password='faculty123',
            first_name='Sarah', last_name='Johnson', role=User.Role.FACULTY,
        )
        faculty = Faculty.objects.create(
            user=faculty_user, employee_id='FAC001',
            department=dept_cs, designation='Associate Professor',
        )
        faculty.subjects.set([sub1, sub2])

        students_data = [
            ('student1', 'STU001', 'John', 'Doe'),
            ('student2', 'STU002', 'Jane', 'Smith'),
            ('student3', 'STU003', 'Mike', 'Wilson'),
            ('student4', 'STU004', 'Emily', 'Brown'),
            ('student5', 'STU005', 'David', 'Lee'),
        ]

        for username, sid, fn, ln in students_data:
            u = User.objects.create_user(
                username=username, email=f'{username}@college.edu', password='student123',
                first_name=fn, last_name=ln, role=User.Role.STUDENT,
            )
            st = Student.objects.create(
                user=u, student_id=sid, department=dept_cs,
                enrollment_year=2023, semester=4,
            )
            st.subjects.set([sub1, sub2])
            for _ in range(15):
                Attendance.objects.get_or_create(
                    student=st, subject=random.choice([sub1, sub2]),
                    date=timezone.now().date() - timedelta(days=random.randint(1, 60)),
                    defaults={
                        'status': random.choice(['present', 'present', 'present', 'absent', 'late']),
                        'method': random.choice(['manual', 'face', 'qr']),
                        'faculty': faculty,
                    },
                )

        self.stdout.write(self.style.SUCCESS(
            'Demo data created!\n'
            'Admin: admin / admin123\n'
            'Faculty: faculty1 / faculty123\n'
            'Students: student1-5 / student123'
        ))
