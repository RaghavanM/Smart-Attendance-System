from django.contrib import admin

from .models import Department, Faculty, FacultySubjectAssignment, Student, Subject


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ('name', 'code')


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'department', 'semester')


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ('student_id', 'user', 'department')
    filter_horizontal = ('subjects',)


@admin.register(Faculty)
class FacultyAdmin(admin.ModelAdmin):
    list_display = ('employee_id', 'user', 'department')
    filter_horizontal = ('subjects',)


admin.site.register(FacultySubjectAssignment)
