from rest_framework import serializers
from django.conf import settings
from .models import Resume, CoverLetter


class ResumeSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Resume
        fields = ('id', 'file', 'file_url', 'original_filename', 'file_size', 'is_primary', 'uploaded_at')
        read_only_fields = ('id', 'uploaded_at', 'file_url', 'original_filename', 'file_size')

    def get_file_url(self, obj):
        request = self.context.get('request')
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return None

    def validate_file(self, value):
        ext = '.' + value.name.split('.')[-1].lower()
        if ext not in settings.ALLOWED_UPLOAD_EXTENSIONS:
            raise serializers.ValidationError(f"File type not allowed. Allowed: {settings.ALLOWED_UPLOAD_EXTENSIONS}")
        if value.size > settings.MAX_UPLOAD_SIZE:
            raise serializers.ValidationError("File too large. Max size: 10MB")
        return value

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['original_filename'] = validated_data['file'].name
        validated_data['file_size'] = validated_data['file'].size
        return super().create(validated_data)


class CoverLetterSerializer(serializers.ModelSerializer):
    class Meta:
        model = CoverLetter
        fields = '__all__'
        read_only_fields = ('id', 'created_at', 'updated_at')

    def validate_job_application(self, value):
        user = self.context['request'].user
        if value.user != user:
            raise serializers.ValidationError("You do not own this job application.")
        return value
