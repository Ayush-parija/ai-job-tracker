import csv
from django.http import HttpResponse
from django.utils import timezone
from django.db.models import Count, Q
from django.db.models.functions import TruncMonth, TruncWeek
from rest_framework import generics, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet
from django_filters.rest_framework import DjangoFilterBackend

from .models import JobApplication
from .serializers import JobApplicationSerializer, JobApplicationListSerializer, DashboardStatsSerializer
from .filters import JobApplicationFilter


class JobApplicationViewSet(ModelViewSet):
    permission_classes = (permissions.IsAuthenticated,)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = JobApplicationFilter
    search_fields = ['company_name', 'role', 'notes', 'job_description', 'location']
    ordering_fields = ['date_applied', 'created_at', 'company_name', 'status']
    ordering = ['-date_applied']

    def get_queryset(self):
        return JobApplication.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.action == 'list':
            return JobApplicationListSerializer
        return JobApplicationSerializer

    @action(detail=False, methods=['get'], url_path='stats')
    def stats(self, request):
        qs = self.get_queryset()
        now = timezone.now()
        week_start = now.date() - timezone.timedelta(days=7)
        month_start = now.date().replace(day=1)

        total = qs.count()
        by_status = dict(qs.values_list('status').annotate(count=Count('id')).values_list('status', 'count'))
        this_week = qs.filter(date_applied__gte=week_start).count()
        this_month = qs.filter(date_applied__gte=month_start).count()

        offers = by_status.get('offer', 0) + by_status.get('accepted', 0)
        interviews = by_status.get('interview', 0)
        success_rate = round((interviews / total) * 100, 1) if total > 0 else 0.0

        monthly_trend = list(
            qs.annotate(month=TruncMonth('date_applied'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('month')
            .values('month', 'count')
        )
        for item in monthly_trend:
            item['month'] = item['month'].strftime('%b %Y') if item['month'] else ''

        weekly_trend = list(
            qs.filter(date_applied__gte=now.date() - timezone.timedelta(weeks=8))
            .annotate(week=TruncWeek('date_applied'))
            .values('week')
            .annotate(count=Count('id'))
            .order_by('week')
            .values('week', 'count')
        )
        for item in weekly_trend:
            item['week'] = item['week'].strftime('%d %b') if item['week'] else ''

        data = {
            'total_applications': total,
            'by_status': by_status,
            'applications_this_week': this_week,
            'applications_this_month': this_month,
            'success_rate': success_rate,
            'monthly_trend': monthly_trend,
            'weekly_trend': weekly_trend,
            'total_offers': offers,
        }
        return Response(data)

    @action(detail=False, methods=['get'], url_path='export/csv')
    def export_csv(self, request):
        qs = self.get_queryset()
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="job_applications.csv"'

        writer = csv.writer(response)
        writer.writerow([
            'Company', 'Role', 'Status', 'Date Applied',
            'Location', 'Remote', 'Salary Range', 'Job URL',
            'Follow Up Date', 'Notes', 'Created At'
        ])
        for job in qs:
            writer.writerow([
                job.company_name, job.role, job.get_status_display(),
                job.date_applied, job.location, job.is_remote,
                job.salary_range, job.job_url, job.follow_up_date,
                job.notes, job.created_at.strftime('%Y-%m-%d %H:%M'),
            ])
        return response
