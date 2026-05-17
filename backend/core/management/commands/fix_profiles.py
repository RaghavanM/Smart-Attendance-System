from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from core.helpers import get_faculty_for_user
from core.models import Department, Student

User = get_user_model()


class Command(BaseCommand):
    help = 'Create missing Faculty/Student profiles for existing users'

    def handle(self, *args, **options):
        department = Department.objects.first()
        fixed = 0

        for user in User.objects.filter(role=User.Role.FACULTY):
            try:
                get_faculty_for_user(user)
                fixed += 1
                self.stdout.write(f'Faculty profile OK: {user.username}')
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'{user.username}: {e}'))

        for user in User.objects.filter(role=User.Role.STUDENT):
            profile, created = Student.objects.get_or_create(
                user=user,
                defaults={
                    'student_id': f'STU-{user.id:05d}',
                    'department': department,
                    'enrollment_year': 2024,
                    'semester': 1,
                },
            )
            if created:
                fixed += 1
                self.stdout.write(f'Created student profile: {user.username}')

        self.stdout.write(self.style.SUCCESS(f'Done. Processed faculty/student profiles.'))
