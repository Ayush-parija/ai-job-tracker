import django_filters
from .models import JobApplication


class JobApplicationFilter(django_filters.FilterSet):
    status = django_filters.CharFilter(lookup_expr='exact')
    company_name = django_filters.CharFilter(lookup_expr='icontains')
    role = django_filters.CharFilter(lookup_expr='icontains')
    date_applied_after = django_filters.DateFilter(field_name='date_applied', lookup_expr='gte')
    date_applied_before = django_filters.DateFilter(field_name='date_applied', lookup_expr='lte')
    is_remote = django_filters.BooleanFilter()
    location = django_filters.CharFilter(lookup_expr='icontains')

    class Meta:
        model = JobApplication
        fields = ['status', 'company_name', 'role', 'date_applied_after', 'date_applied_before', 'is_remote', 'location']
