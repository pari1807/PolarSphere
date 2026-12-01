from django.shortcuts import render
from research.models import Paper, Category
from events.models import Event
from media_center.models import Story
from climate.models import SeaIceReading, TemperatureReading, DataSourceLog
from community.models import Thread, Community
from observatory.models import Station

import os
from django.conf import settings
from django.core.cache import cache
from django.db.models import Count, Q
from django.http import HttpResponse, JsonResponse
from django.views.static import serve
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from core.models import NewsItem


@api_view(['GET'])
@permission_classes([AllowAny])
def api_health_ping(request):
    return Response({'status': 'ok', 'service': 'PolarSphere Django REST API'})


@api_view(['GET'])
@permission_classes([AllowAny])
def api_public_landing(request):
    """Public read-only summary data for the unauthenticated PolarSphere homepage."""
    force_refresh = request.GET.get('refresh') == '1'
    if not force_refresh:
        cached = cache.get('public_landing_payload')
        if cached is not None:
            return Response(cached)

    news_items = list(NewsItem.objects.filter(is_published=True).order_by('-published_date', '-id')[:2])
    papers_qs = list(Paper.objects.select_related('category').filter(status='published')[:3])
    events_qs = list(Event.objects.filter(is_published=True).exclude(status='draft')[:3])
    communities_qs = list(
        Community.objects.filter(is_published=True).annotate(
            approved_members=Count('memberships', filter=Q(memberships__status='approved'))
        )[:3]
    )

    payload = {
        'stations_count': Station.objects.filter(is_active=True).count(),
        'news': [{
            'id': n.id,
            'title': n.title,
            'summary': n.summary,
            'category': n.category,
            'is_announcement': n.is_announcement,
        } for n in news_items],
        'papers': [{
            'id': p.id,
            'title': p.title,
            'category_name': p.category.name,
            'year': p.year,
            'authors': p.authors,
            'plain_summary': p.plain_summary,
            'reading_level': p.reading_level,
        } for p in papers_qs],
        'events': [{
            'id': e.id,
            'title': e.title,
            'type_display': e.get_event_type_display(),
            'start_time': e.start_time,
            'speaker_name': e.speaker_name,
            'venue': e.venue,
        } for e in events_qs],
        'communities': [{
            'id': c.id,
            'name': c.name,
            'category': c.category,
            'members_count': c.approved_members,
            'description': c.description,
        } for c in communities_qs],
    }
    cache.set('public_landing_payload', payload, timeout=60)
    return Response(payload)


def serve_protected_lab_media(request, path):
    """Enforces authentication & ownership on private uploaded Climate Data Lab files."""
    from accounts.authentication import verify_auth_token
    from climate.models import UserClimateUpload

    user = request.user if request.user.is_authenticated else None
    if not user:
        auth_header = request.META.get('HTTP_AUTHORIZATION', '').strip()
        if auth_header.lower().startswith('bearer '):
            user = verify_auth_token(auth_header.split(None, 1)[1].strip())
    if not user:
        return JsonResponse({'detail': 'Authentication credentials were not provided.'}, status=401)
    clean_path = path.lstrip('/')
    rel_file = f'climate_lab/{clean_path}'
    if not (user.is_staff or user.is_superuser):
        owns_file = UserClimateUpload.objects.filter(user=user, file=rel_file).exists()
        if not owns_file:
            return JsonResponse({'detail': 'You do not have permission to access this file.'}, status=403)
    return serve(request, clean_path, document_root=settings.MEDIA_ROOT / 'climate_lab')


@api_view(['GET'])
@permission_classes([AllowAny])
def api_public_news(request):
    items = NewsItem.objects.filter(is_published=True)
    return Response([{
        'id': n.id,
        'title': n.title,
        'slug': n.slug,
        'summary': n.summary,
        'content': n.content,
        'category': n.category,
        'source': n.source,
        'url': n.url,
        'published_date': n.published_date,
        'is_featured': n.is_featured,
        'is_announcement': n.is_announcement,
    } for n in items])


def react_app_view(request, *args, **kwargs):
    """Serves the compiled React SPA index.html when co-located, or API status if deployed separately."""
    index_path = settings.FRONTEND_DIST_DIR / 'index.html'
    if os.path.exists(index_path):
        with open(index_path, 'r', encoding='utf-8') as f:
            return HttpResponse(f.read())
    return JsonResponse({
        'service': 'PolarSphere Backend API',
        'status': 'operational',
        'endpoints': {
            'health': '/api/health/',
            'climate_overview': '/api/climate/overview/',
            'research_library': '/api/research-resources/',
            'climate_datasets': '/api/climate-datasets/',
            'admin': '/admin/',
        },
    })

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
