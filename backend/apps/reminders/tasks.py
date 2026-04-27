from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone


@shared_task(name='reminders.send_due_reminders')
def send_due_reminders():
    """
    Celery task: runs periodically to email users about upcoming reminders.
    Sends emails for reminders due within the next 24 hours.
    """
    from .models import Reminder

    now = timezone.now()
    due_soon = now + timezone.timedelta(hours=24)

    reminders = Reminder.objects.filter(
        email_sent=False,
        is_done=False,
        reminder_date__gte=now,
        reminder_date__lte=due_soon,
    ).select_related('job_application__user')

    sent_count = 0
    for reminder in reminders:
        user = reminder.job_application.user
        if not user.email:
            continue
        try:
            send_mail(
                subject=f"[Job Tracker] Reminder: {reminder.title or reminder.get_reminder_type_display()}",
                message=(
                    f"Hi {user.first_name or user.username},\n\n"
                    f"This is a reminder for your job application:\n"
                    f"Company: {reminder.job_application.company_name}\n"
                    f"Role: {reminder.job_application.role}\n"
                    f"Type: {reminder.get_reminder_type_display()}\n"
                    f"Date: {reminder.reminder_date.strftime('%Y-%m-%d %H:%M UTC')}\n"
                    f"Notes: {reminder.notes}\n\n"
                    f"Good luck!\n— Job Tracker"
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )
            reminder.email_sent = True
            reminder.save(update_fields=['email_sent'])
            sent_count += 1
        except Exception as e:
            print(f"Failed to send reminder email for reminder {reminder.id}: {e}")

    return f"Sent {sent_count} reminder emails."
