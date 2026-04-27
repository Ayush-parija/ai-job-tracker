from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Resume, CoverLetter
from .serializers import ResumeSerializer, CoverLetterSerializer


class ResumeListCreateView(generics.ListCreateAPIView):
    serializer_class = ResumeSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user)


class ResumeDetailView(generics.RetrieveDestroyAPIView):
    serializer_class = ResumeSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user)


class CoverLetterListCreateView(generics.ListCreateAPIView):
    serializer_class = CoverLetterSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return CoverLetter.objects.filter(
            job_application__user=self.request.user
        )


class CoverLetterDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CoverLetterSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return CoverLetter.objects.filter(
            job_application__user=self.request.user
        )
