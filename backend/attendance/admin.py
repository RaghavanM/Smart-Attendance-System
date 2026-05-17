from django.contrib import admin

from .models import Attendance, AttendanceLog, FaceData, Notification, QRScan, QRSession


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = ('student', 'subject', 'date', 'status', 'method')
    list_filter = ('status', 'method', 'date')


admin.site.register(FaceData)
admin.site.register(QRSession)
admin.site.register(QRScan)
admin.site.register(Notification)
admin.site.register(AttendanceLog)
