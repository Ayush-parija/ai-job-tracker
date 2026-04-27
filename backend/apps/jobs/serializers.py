from rest_framework import serializers
from .models import JobApplication


class JobApplicationSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    days_since_applied = serializers.SerializerMethodField()

    class Meta:
        model = JobApplication
        fields = '__all__'
        read_only_fields = ('user', 'created_at', 'updated_at', 'status_display', 'days_since_applied')

    def get_days_since_applied(self, obj):
        from django.utils import timezone
        if obj.date_applied:
            delta = timezone.now().date() - obj.date_applied
            return delta.days
        return None

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class JobApplicationListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = JobApplication
        fields = (
            'id', 'company_name', 'role', 'status', 'status_display',
            'date_applied', 'location', 'is_remote', 'job_url',
            'follow_up_date', 'created_at',
        )


class DashboardStatsSerializer(serializers.Serializer):
    total_applications = serializers.IntegerField()
    by_status = serializers.DictField()
    applications_this_week = serializers.IntegerField()
    applications_this_month = serializers.IntegerField()
    success_rate = serializers.FloatField()
    monthly_trend = serializers.ListField()
    weekly_trend = serializers.ListField()
