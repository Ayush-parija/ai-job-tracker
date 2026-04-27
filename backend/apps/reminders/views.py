from rest_framework import generics, permissions
from .models import Reminder
from .serializers import ReminderSerializer


class ReminderListCreateView(generics.ListCreateAPIView):
    serializer_class = ReminderSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Reminder.objects.filter(
            job_application__user=self.request.user
        )


class ReminderDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ReminderSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Reminder.objects.filter(
            job_application__user=self.request.user
        )
