from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Photo, Video, Story
from .serializers import (
    PhotoSerializer, VideoSerializer,
    StoryListSerializer, StoryDetailSerializer,
)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_photos(request):
    photos = Photo.objects.filter(is_published=True)
    category = request.GET.get('category')
    if category:
        photos = photos.filter(category=category)
    return Response(PhotoSerializer(photos, many=True, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_videos(request):
    videos = Video.objects.filter(is_published=True)
    category = request.GET.get('category')
    if category:
        videos = videos.filter(category=category)
    return Response(VideoSerializer(videos, many=True, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_stories(request):
    stories = Story.objects.filter(is_published=True)
    return Response(StoryListSerializer(stories, many=True, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_story_detail(request, story_id):
    try:
        story = Story.objects.prefetch_related('days').get(pk=story_id)
    except Story.DoesNotExist:
        return Response({'error': 'Story not found.'}, status=404)
    return Response(StoryDetailSerializer(story, context={'request': request}).data)
