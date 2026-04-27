from django.urls import path
from .views import GenerateCoverLetterView, AnalyzeResumeView

urlpatterns = [
    path('generate-cover-letter/', GenerateCoverLetterView.as_view(), name='generate-cover-letter'),
    path('analyze-resume/', AnalyzeResumeView.as_view(), name='analyze-resume'),
]
