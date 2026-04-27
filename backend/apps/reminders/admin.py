from django.contrib import admin
from .models import Reminder


@admin.register(Reminder)
class ReminderAdmin(admin.ModelAdmin):
    list_display = ('job_application', 'reminder_type', 'reminder_date', 'email_sent', 'is_done')
    list_filter = ('reminder_type', 'email_sent', 'is_done')
    ordering = ('reminder_date',)
