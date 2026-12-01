from django.shortcuts import render
from research.models import Paper, Category
from events.models import Event
from media_center.models import Story
from climate.models import SeaIceReading, TemperatureReading, DataSourceLog
from community.models import Thread

import os
from django.conf import settings
from django.http import HttpResponse, Http404

def react_app_view(request, *args, **kwargs):
    """Serves the compiled React SPA index.html for all frontend routes."""
    index_path = settings.BASE_DIR / 'frontend' / 'dist' / 'index.html'
    if os.path.exists(index_path):
        with open(index_path, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read())
    return HttpResponse(
        "<h2>PolarSphere React frontend not built yet.</h2><p>Run <code>cd frontend && npm run build</code></p>",
        status=503
    )

def landing_view(request):
    featured_papers = Paper.objects.filter(is_featured=True).select_related('category')[:3]
    if not featured_papers.exists():
        featured_papers = Paper.objects.all().select_related('category')[:3]

    upcoming_events = Event.objects.filter(is_published=True).order_by('start_time')[:2]
    featured_stories = Story.objects.all()[:3]
    
    stats = {
        'papers_count': Paper.objects.count() or 1240,
        'stations_count': 84,
        'events_count': Event.objects.count() or 28,
        'data_points_k': 450,
    }

    context = {
        'featured_papers': featured_papers,
        'upcoming_events': upcoming_events,
        'featured_stories': featured_stories,
        'stats': stats,
    }
    return render(request, 'landing.html', context)

def explore_view(request):
    query = request.GET.get('q', '').strip()
    papers = []
    events = []
    stories = []
    threads = []

    if query:
        papers = Paper.objects.filter(title__icontains=query) | Paper.objects.filter(plain_summary__icontains=query)
        events = Event.objects.filter(title__icontains=query) | Event.objects.filter(description__icontains=query)
        stories = Story.objects.filter(title__icontains=query) | Story.objects.filter(lead_paragraph__icontains=query)
        threads = Thread.objects.filter(title__icontains=query)

    context = {
        'query': query,
        'papers': papers[:8],
        'events': events[:4],
        'stories': stories[:4],
        'threads': threads[:6],
        'total_results': len(papers) + len(events) + len(stories) + len(threads)
    }
    return render(request, 'explore.html', context)

def about_view(request):
    return render(request, 'about.html')
