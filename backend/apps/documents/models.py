import os
from django.db import models
from django.conf import settings
from apps.jobs.models import JobApplication


def resume_upload_path(instance, filename):
    return f'resumes/user_{instance.user.id}/{filename}'


def cover_letter_upload_path(instance, filename):
    return f'cover_letters/job_{instance.job_application.id}/{filename}'


class Resume(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='resumes'
    )
    file = models.FileField(upload_to=resume_upload_path)
    original_filename = models.CharField(max_length=255)
    file_size = models.PositiveIntegerField(default=0)  # bytes
    is_primary = models.BooleanField(default=False)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.user.username} - {self.original_filename}"

    def save(self, *args, **kwargs):
        if self.is_primary:
            # Ensure only one primary resume per user
            Resume.objects.filter(user=self.user, is_primary=True).update(is_primary=False)
        super().save(*args, **kwargs)


class CoverLetter(models.Model):
    job_application = models.ForeignKey(
        JobApplication, on_delete=models.CASCADE, related_name='cover_letters'
    )
    content = models.TextField()
    file = models.FileField(upload_to=cover_letter_upload_path, null=True, blank=True)
    is_ai_generated = models.BooleanField(default=False)
    ai_prompt_used = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Cover Letter for {self.job_application}"
