from django.db import models
from django.conf import settings

class Event(models.Model):
    EVENT_TYPES = [
        ('webinar', 'Virtual Webinar & Presentation'),
        ('symposium', 'Scientific Symposium'),
        ('workshop', 'Educational Workshop / Masterclass'),
        ('briefing', 'Climate Policy Briefing'),
    ]

    STATUS_CHOICES = [
        ('published', 'Published'),
        ('draft', 'Draft'),
        ('cancelled', 'Cancelled'),
    ]

    title = models.CharField(max_length=250)
    slug = models.SlugField(unique=True)
    event_type = models.CharField(max_length=20, choices=EVENT_TYPES, default='webinar')
    speaker_name = models.CharField(max_length=150)
    speaker_title = models.CharField(max_length=200, blank=True)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    registration_deadline = models.DateTimeField(blank=True, null=True)
    max_participants = models.PositiveIntegerField(blank=True, null=True)
    venue = models.CharField(max_length=250, default='Virtual Live Stream')
    meeting_url = models.URLField(blank=True, default='')
    description = models.TextField()
    agenda = models.TextField(blank=True, help_text="Session breakdown or schedule")
    banner_image = models.ImageField(upload_to='events/', blank=True, null=True)
    recording_url = models.URLField(blank=True, help_text="Link to replay video if past event")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='published')
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['start_time']

    def __str__(self):
        return self.title

class Registration(models.Model):
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='registrations')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='event_registrations')
    registered_at = models.DateTimeField(auto_now_add=True)
    attended = models.BooleanField(default=False)
    certificate_issued = models.BooleanField(default=False)
    notes = models.TextField(blank=True)

    class Meta:
        unique_together = ('event', 'user')

    def __str__(self):
        return f"{self.user.username} registered for {self.event.title}"
