from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Department, Faculty, FacultySubjectAssignment, Student, Subject

User = get_user_model()


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = '__all__'


class SubjectSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)

    class Meta:
        model = Subject
        fields = '__all__'


class UserNestedSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'phone', 'profile_image', 'role')


class StudentSerializer(serializers.ModelSerializer):
    user = UserNestedSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role=User.Role.STUDENT),
        source='user',
        write_only=True,
        required=False,
    )
    department_name = serializers.CharField(source='department.name', read_only=True)
    subject_ids = serializers.PrimaryKeyRelatedField(
        queryset=Subject.objects.all(),
        source='subjects',
        many=True,
        write_only=True,
        required=False,
    )
    subjects_detail = SubjectSerializer(source='subjects', many=True, read_only=True)

    class Meta:
        model = Student
        fields = '__all__'


class StudentCreateSerializer(serializers.Serializer):
    username = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    phone = serializers.CharField(required=False, allow_blank=True)
    student_id = serializers.CharField()
    department = serializers.PrimaryKeyRelatedField(queryset=Department.objects.all())
    enrollment_year = serializers.IntegerField(default=2024)
    semester = serializers.IntegerField(default=1)
    subject_ids = serializers.ListField(child=serializers.IntegerField(), required=False)

    def create(self, validated_data):
        subject_ids = validated_data.pop('subject_ids', [])
        user = User.objects.create_user(
            username=validated_data.pop('username'),
            email=validated_data.pop('email'),
            password=validated_data.pop('password'),
            first_name=validated_data.pop('first_name'),
            last_name=validated_data.pop('last_name'),
            phone=validated_data.pop('phone', ''),
            role=User.Role.STUDENT,
        )
        student = Student.objects.create(user=user, **validated_data)
        if subject_ids:
            student.subjects.set(Subject.objects.filter(id__in=subject_ids))
        return student


class FacultySerializer(serializers.ModelSerializer):
    user = UserNestedSerializer(read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    subjects_detail = SubjectSerializer(source='subjects', many=True, read_only=True)
    subject_ids = serializers.PrimaryKeyRelatedField(
        queryset=Subject.objects.all(),
        source='subjects',
        many=True,
        write_only=True,
        required=False,
    )

    class Meta:
        model = Faculty
        fields = '__all__'


class FacultyCreateSerializer(serializers.Serializer):
    username = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    phone = serializers.CharField(required=False, allow_blank=True)
    employee_id = serializers.CharField()
    department = serializers.PrimaryKeyRelatedField(queryset=Department.objects.all())
    designation = serializers.CharField(default='Assistant Professor')
    subject_ids = serializers.ListField(child=serializers.IntegerField(), required=False)

    def create(self, validated_data):
        subject_ids = validated_data.pop('subject_ids', [])
        user = User.objects.create_user(
            username=validated_data.pop('username'),
            email=validated_data.pop('email'),
            password=validated_data.pop('password'),
            first_name=validated_data.pop('first_name'),
            last_name=validated_data.pop('last_name'),
            phone=validated_data.pop('phone', ''),
            role=User.Role.FACULTY,
        )
        faculty = Faculty.objects.create(user=user, **validated_data)
        if subject_ids:
            faculty.subjects.set(Subject.objects.filter(id__in=subject_ids))
        return faculty


class FacultySubjectAssignmentSerializer(serializers.ModelSerializer):
    faculty_name = serializers.CharField(source='faculty.user.get_full_name', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True)

    class Meta:
        model = FacultySubjectAssignment
        fields = '__all__'
