from django.urls import path
from .views import ResumeListCreateView, ResumeDetailView, CoverLetterListCreateView, CoverLetterDetailView

urlpatterns = [
    path('resumes/', ResumeListCreateView.as_view(), name='resume-list'),
    path('resumes/<int:pk>/', ResumeDetailView.as_view(), name='resume-detail'),
    path('cover-letters/', CoverLetterListCreateView.as_view(), name='cover-letter-list'),
    path('cover-letters/<int:pk>/', CoverLetterDetailView.as_view(), name='cover-letter-detail'),
]
