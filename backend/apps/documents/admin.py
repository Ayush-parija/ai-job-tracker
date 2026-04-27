from django.contrib import admin
from .models import Resume, CoverLetter


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ('user', 'original_filename', 'is_primary', 'uploaded_at')
    list_filter = ('is_primary',)


@admin.register(CoverLetter)
class CoverLetterAdmin(admin.ModelAdmin):
    list_display = ('job_application', 'is_ai_generated', 'created_at')
    list_filter = ('is_ai_generated',)
