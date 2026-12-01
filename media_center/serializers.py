from rest_framework import serializers
from .models import Photo, Video, Story, StoryDay


class PhotoSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = Photo
        fields = [
            'id', 'title', 'category', 'category_display', 'image',
            'caption', 'photographer', 'location', 'date_taken',
        ]


class VideoSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = Video
        fields = [
            'id', 'title', 'category', 'category_display',
            'video_url', 'thumbnail', 'duration_minutes', 'description',
        ]


class StoryDaySerializer(serializers.ModelSerializer):
    class Meta:
        model = StoryDay
        fields = ['id', 'day_number', 'title', 'date', 'content', 'image']


class StoryListSerializer(serializers.ModelSerializer):
    days_count = serializers.SerializerMethodField()

    class Meta:
        model = Story
        fields = [
            'id', 'title', 'slug', 'expedition_name', 'author',
            'author_role', 'hero_image', 'lead_paragraph',
            'published_date', 'is_timeline', 'days_count',
        ]

    def get_days_count(self, obj):
        return obj.days.count()


class StoryDetailSerializer(StoryListSerializer):
    days = StoryDaySerializer(many=True, read_only=True)

    class Meta(StoryListSerializer.Meta):
        fields = StoryListSerializer.Meta.fields + ['days']
