from django.contrib import admin
from .models import JobApplication


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = ('company_name', 'role', 'status', 'date_applied', 'user')
    list_filter = ('status', 'is_remote')
    search_fields = ('company_name', 'role', 'user__email')
    ordering = ('-date_applied',)
