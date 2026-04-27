from django.db import models
from django.conf import settings
from apps.jobs.models import JobApplication


class Reminder(models.Model):
    REMINDER_TYPE_CHOICES = [
        ('follow_up', 'Follow Up'),
        ('interview', 'Interview'),
        ('deadline', 'Application Deadline'),
        ('other', 'Other'),
    ]

    job_application = models.ForeignKey(
        JobApplication, on_delete=models.CASCADE, related_name='reminders'
    )
    reminder_type = models.CharField(max_length=20, choices=REMINDER_TYPE_CHOICES, default='follow_up')
    reminder_date = models.DateTimeField()
    title = models.CharField(max_length=255, default='')
    notes = models.TextField(blank=True, default='')
    email_sent = models.BooleanField(default=False)
    is_done = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['reminder_date']

    def __str__(self):
        return f"{self.get_reminder_type_display()} for {self.job_application} on {self.reminder_date}"
