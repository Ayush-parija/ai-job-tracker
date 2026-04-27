from django.db import models
from django.conf import settings


class JobApplication(models.Model):
    STATUS_CHOICES = [
        ('applied', 'Applied'),
        ('interview', 'Interview'),
        ('rejected', 'Rejected'),
        ('offer', 'Offer'),
        ('accepted', 'Accepted'),
        ('withdrawn', 'Withdrawn'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='job_applications'
    )
    company_name = models.CharField(max_length=255, db_index=True)
    role = models.CharField(max_length=255)
    job_description = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='applied', db_index=True)
    date_applied = models.DateField(db_index=True)
    notes = models.TextField(blank=True, default='')
    follow_up_date = models.DateField(null=True, blank=True)
    salary_range = models.CharField(max_length=100, blank=True, default='')
    job_url = models.URLField(blank=True, default='')
    location = models.CharField(max_length=255, blank=True, default='')
    is_remote = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date_applied', '-created_at']
        indexes = [
            models.Index(fields=['user', 'status']),
            models.Index(fields=['user', 'date_applied']),
        ]

    def __str__(self):
        return f"{self.role} @ {self.company_name} ({self.status})"
