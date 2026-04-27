from rest_framework import serializers
from .models import Reminder


class ReminderSerializer(serializers.ModelSerializer):
    job_title = serializers.SerializerMethodField(read_only=True)
    company_name = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Reminder
        fields = '__all__'
        read_only_fields = ('id', 'email_sent', 'created_at')

    def get_job_title(self, obj):
        return obj.job_application.role

    def get_company_name(self, obj):
        return obj.job_application.company_name

    def validate_job_application(self, value):
        user = self.context['request'].user
        if value.user != user:
            raise serializers.ValidationError("You do not own this job application.")
        return value
