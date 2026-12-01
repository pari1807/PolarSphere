from django.shortcuts import render, get_object_or_404
from .models import Photo, Video, Story

def media_center_view(request):
    photos = Photo.objects.all()[:12]
    videos = Video.objects.all()[:6]
    stories = Story.objects.prefetch_related('days').all()[:6]

    context = {
        'photos': photos,
        'videos': videos,
        'stories': stories,
    }
    return render(request, 'media_center/hub.html', context)

def story_detail_view(request, story_id):
    story = get_object_or_404(Story.objects.prefetch_related('days'), pk=story_id)
    context = {
        'story': story,
        'days': story.days.all()
    }
    return render(request, 'media_center/story.html', context)
