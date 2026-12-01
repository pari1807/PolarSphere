from rest_framework import serializers
from .models import Event, Registration


class EventListSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_event_type_display', read_only=True)
    registrations_count = serializers.SerializerMethodField()
    is_registered = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            'id', 'title', 'slug', 'event_type', 'type_display',
            'speaker_name', 'speaker_title', 'start_time', 'end_time',
            'registration_deadline', 'max_participants',
            'venue', 'meeting_url', 'banner_image', 'status', 'is_published',
            'registrations_count', 'is_registered',
        ]

    def get_registrations_count(self, obj):
        return obj.registrations.count()

    def get_is_registered(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Registration.objects.filter(user=request.user, event=obj).exists()
        return False


class EventDetailSerializer(EventListSerializer):
    class Meta(EventListSerializer.Meta):
        fields = EventListSerializer.Meta.fields + [
            'description', 'agenda', 'recording_url', 'created_at',
        ]
