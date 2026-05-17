from core.models import Department, Faculty


def get_faculty_for_user(user, subject=None):
    """
    Resolve or create a Faculty profile for attendance/QR actions.
    Faculty users without a profile get one auto-created.
    Admins use a faculty member assigned to the subject, or the first available.
    """
    if user.role == 'faculty':
        department = Department.objects.first()
        faculty, created = Faculty.objects.get_or_create(
            user=user,
            defaults={
                'employee_id': f'FAC-{user.id:05d}',
                'designation': 'Faculty Member',
                'department': department,
            },
        )
        if created and department is None:
            pass
        if subject is not None:
            faculty.subjects.add(subject)
        return faculty

    if user.role == 'admin':
        if subject is not None:
            assigned = Faculty.objects.filter(subjects=subject).first()
            if assigned:
                return assigned
        faculty = Faculty.objects.first()
        if faculty:
            return faculty
        raise ValueError(
            'No faculty members in the system. Run: python manage.py seed_demo'
        )

    raise ValueError('Only faculty or admin can perform this action.')
