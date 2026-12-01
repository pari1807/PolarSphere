from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = [
        ('researcher', 'Polar Researcher'),
        ('student', 'University Student'),
        ('educator', 'Educator'),
        ('policymaker', 'Climate Analyst / Policymaker'),
        ('public', 'General Public / Curious Explorer'),
    ]

    role = models.CharField(max_length=30, choices=ROLE_CHOICES, default='public')
    institution = models.CharField(max_length=200, blank=True, default='')
    country = models.CharField(max_length=100, blank=True, default='')
    interests = models.JSONField(default=list, blank=True, help_text="List of interested category slugs")
    profile_image = models.ImageField(upload_to='profiles/', blank=True, null=True)
    bio = models.TextField(blank=True, default='')
    is_public_profile = models.BooleanField(default=True)
    newsletter_subscribed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
