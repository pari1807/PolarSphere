from django.contrib import admin
from .models import Event, Registration


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'event_type', 'speaker_name', 'start_time', 'venue', 'is_published')
    list_filter = ('event_type', 'is_published')
    search_fields = ('title', 'speaker_name', 'venue')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):
    list_display = ('user', 'event', 'registered_at', 'attended', 'certificate_issued')
    list_filter = ('attended', 'certificate_issued', 'event')
    search_fields = ('user__username', 'event__title')
