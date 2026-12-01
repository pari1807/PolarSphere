import time
import os
import requests
from datetime import timedelta
from django.db import connection
from django.db.models import Count, Q
from django.db.models.functions import TruncDate
from django.utils import timezone
from django.utils.text import slugify
from rest_framework import permissions, status as drf_status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response

from accounts.models import User
from django.contrib.sessions.models import Session
from research.models import Category, Paper, ResearchResource
from research.serializers import PaperDetailSerializer, ResearchResourceSerializer
from climate.models import SeaIceReading, TemperatureReading, DataSourceLog, ClimateDataset
from climate.serializers import ClimateDatasetSerializer
from community.models import Community, CommunityMembership, Thread, Question, Report
from community.serializers import (
    CommunitySerializer, CommunityMembershipSerializer,
    QuestionSerializer, ReportSerializer,
)
from events.models import Event, Registration
from events.serializers import EventDetailSerializer
from media_center.models import Photo, Video, Story
from media_center.serializers import PhotoSerializer, VideoSerializer, StoryListSerializer
from learning.models import Topic
from learning.serializers import TopicDetailSerializer
from core.models import NewsItem
from observatory.models import Station
from observatory.serializers import StationSerializer
from climate.models import SeaIceReading, TemperatureReading, DataSourceLog


class IsAdminStaff(permissions.BasePermission):
    """Restricts access strictly to authenticated Django staff or superuser accounts."""
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_staff or request.user.is_superuser)
        )


def _unique_slug(model_cls, base_text, instance_id=None):
    base = slugify(base_text)[:180] or 'item'
    slug = base
    idx = 1
    qs = model_cls.objects.all()
    if instance_id:
        qs = qs.exclude(pk=instance_id)
    while qs.filter(slug=slug).exists():
        slug = f"{base}-{idx}"
        idx += 1
    return slug


# ─────────────────────────────────────────────────────────────────
# 1. MISSION CONTROL OVERVIEW
# ─────────────────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAdminStaff])
def admin_overview(request):
    now = timezone.now()
    total_users = User.objects.count()
    active_users = User.objects.filter(is_active=True).count()
    logged_in_total = User.objects.filter(last_login__isnull=False).count()
    logged_in_24h = User.objects.filter(last_login__gte=now - timedelta(hours=24)).count()
    active_sessions = Session.objects.filter(expire_date__gte=now).count()
    total_papers = Paper.objects.count()
    published_papers = Paper.objects.filter(status='published').count()
    draft_papers = Paper.objects.filter(status='draft').count()
    archived_papers = Paper.objects.filter(status='archived').count()
    total_communities = Community.objects.count()
    published_communities = Community.objects.filter(is_published=True).count()
    upcoming_events = Event.objects.filter(is_published=True, start_time__gte=now).exclude(status='cancelled').count()
    total_registrations = Registration.objects.count()
    pending_questions = Question.objects.filter(is_approved=False).count()
    pending_reports = Report.objects.filter(status='pending').count()

    # Recent platform activities from real DB tables
    activities = []
    for u in User.objects.order_by('-date_joined')[:4]:
        activities.append({
            'type': 'user',
            'title': f'User registered: {u.username}',
            'meta': u.get_role_display(),
            'timestamp': u.date_joined.isoformat(),
        })
    for p in Paper.objects.order_by('-created_at')[:4]:
        activities.append({
            'type': 'paper',
            'title': f'Paper ({p.status}): {p.title[:70]}',
            'meta': p.authors,
            'timestamp': p.created_at.isoformat(),
        })
    for r in Registration.objects.select_related('user', 'event').order_by('-registered_at')[:4]:
        activities.append({
            'type': 'registration',
            'title': f'{r.user.username} registered for {r.event.title[:50]}',
            'meta': r.event.venue,
            'timestamp': r.registered_at.isoformat(),
        })
    for c in Community.objects.order_by('-created_at')[:3]:
        activities.append({
            'type': 'community',
            'title': f'Community: {c.name}',
            'meta': c.category,
            'timestamp': c.created_at.isoformat(),
        })
    activities.sort(key=lambda x: x['timestamp'], reverse=True)

    stations = Station.objects.filter(is_active=True)

    return Response({
        'stats': {
            'total_users': total_users,
            'active_users': active_users,
            'logged_in_total': logged_in_total,
            'logged_in_24h': logged_in_24h,
            'active_sessions': active_sessions,
            'total_papers': total_papers,
            'published_papers': published_papers,
            'draft_papers': draft_papers,
            'archived_papers': archived_papers,
            'total_communities': total_communities,
            'published_communities': published_communities,
            'upcoming_events': upcoming_events,
            'total_registrations': total_registrations,
            'pending_questions': pending_questions,
            'pending_reports': pending_reports,
            'active_stations': stations.count(),
        },
        'recent_activities': activities[:10],
        'stations': StationSerializer(stations, many=True).data,
    })


# ─────────────────────────────────────────────────────────────────
# 2. RESEARCH MANAGEMENT
# ─────────────────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAdminStaff])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_papers_list_create(request):
    if request.method == 'GET':
        papers = Paper.objects.select_related('category').all()
        status_filter = request.GET.get('status')
        category = request.GET.get('category')
        search = request.GET.get('search')
        if status_filter and status_filter != 'all':
            papers = papers.filter(status=status_filter)
        if category:
            papers = papers.filter(category__slug=category)
        if search:
            papers = papers.filter(
                Q(title__icontains=search)
                | Q(authors__icontains=search)
                | Q(keywords__icontains=search)
                | Q(doi__icontains=search)
            )
        return Response(PaperDetailSerializer(papers, many=True, context={'request': request}).data)

    data = request.data
    title = (data.get('title') or '').strip()
    if not title:
        return Response({'error': 'Title is required.'}, status=400)

    category_id = data.get('category')
    try:
        category = Category.objects.get(pk=category_id) if category_id else Category.objects.first()
    except Category.DoesNotExist:
        category = Category.objects.first()
    if not category:
        return Response({'error': 'No research categories exist yet.'}, status=400)

    pub_date = data.get('publication_date') or None
    year_val = int(data.get('year') or (pub_date[:4] if pub_date else 2026))
    status_val = data.get('status', 'draft')
    if status_val not in ('draft', 'published', 'archived'):
        status_val = 'draft'

    paper = Paper.objects.create(
        title=title,
        slug=_unique_slug(Paper, data.get('slug') or title),
        category=category,
        authors=data.get('authors', 'PolarSphere Consortium'),
        institution=data.get('institution', ''),
        year=year_val,
        publication_date=pub_date,
        abstract=data.get('abstract', ''),
        plain_summary=data.get('plain_summary') or data.get('abstract', '')[:300],
        reading_level=data.get('reading_level', 'intermediate'),
        keywords=data.get('keywords', ''),
        doi=data.get('doi', ''),
        citation_text=data.get('citation_text', ''),
        status=status_val,
        is_featured=str(data.get('is_featured', 'false')).lower() in ('true', '1', 'yes'),
        pdf_file=request.FILES.get('pdf_file'),
        cover_image=request.FILES.get('cover_image'),
    )
    return Response(PaperDetailSerializer(paper, context={'request': request}).data, status=drf_status.HTTP_201_CREATED)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAdminStaff])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_paper_detail(request, paper_id):
    try:
        paper = Paper.objects.select_related('category').get(pk=paper_id)
    except Paper.DoesNotExist:
        return Response({'error': 'Paper not found.'}, status=404)

    if request.method == 'GET':
        return Response(PaperDetailSerializer(paper, context={'request': request}).data)

    if request.method == 'DELETE':
        paper.delete()
        return Response({'message': 'Paper deleted.'})

    data = request.data
    for field in ('title', 'authors', 'institution', 'abstract', 'plain_summary', 'reading_level', 'keywords', 'doi', 'citation_text'):
        if field in data:
            setattr(paper, field, data.get(field))
    if 'category' in data and data.get('category'):
        paper.category_id = data.get('category')
    if 'year' in data and data.get('year'):
        paper.year = int(data.get('year'))
    if 'publication_date' in data:
        paper.publication_date = data.get('publication_date') or None
    if 'status' in data and data.get('status') in ('draft', 'published', 'archived'):
        paper.status = data.get('status')
    if 'is_featured' in data:
        paper.is_featured = str(data.get('is_featured')).lower() in ('true', '1', 'yes')
    if 'pdf_file' in request.FILES:
        paper.pdf_file = request.FILES['pdf_file']
    if 'cover_image' in request.FILES:
        paper.cover_image = request.FILES['cover_image']

    paper.save()
    return Response(PaperDetailSerializer(paper, context={'request': request}).data)


# ─────────────────────────────────────────────────────────────────
# 3. COMMUNITY MANAGEMENT
# ─────────────────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAdminStaff])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_communities_list_create(request):
    if request.method == 'GET':
        communities = Community.objects.all()
        return Response(CommunitySerializer(communities, many=True, context={'request': request}).data)

    data = request.data
    name = (data.get('name') or '').strip()
    if not name:
        return Response({'error': 'Community name is required.'}, status=400)

    comm = Community.objects.create(
        name=name,
        slug=_unique_slug(Community, data.get('slug') or name),
        category=data.get('category', 'Polar Science'),
        description=data.get('description', ''),
        membership_policy=data.get('membership_policy', 'open'),
        is_published=str(data.get('is_published', 'true')).lower() in ('true', '1', 'yes'),
        cover_image=request.FILES.get('cover_image'),
        created_by=request.user,
    )
    # Automatically add creator as community admin
    CommunityMembership.objects.get_or_create(
        community=comm, user=request.user, defaults={'role': 'admin', 'status': 'approved'}
    )
    return Response(CommunitySerializer(comm, context={'request': request}).data, status=drf_status.HTTP_201_CREATED)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAdminStaff])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_community_detail(request, community_id):
    try:
        comm = Community.objects.get(pk=community_id)
    except Community.DoesNotExist:
        return Response({'error': 'Community not found.'}, status=404)

    if request.method == 'DELETE':
        comm.delete()
        return Response({'message': 'Community deleted.'})

    data = request.data
    for field in ('name', 'category', 'description', 'membership_policy'):
        if field in data:
            setattr(comm, field, data.get(field))
    if 'is_published' in data:
        comm.is_published = str(data.get('is_published')).lower() in ('true', '1', 'yes')
    if 'cover_image' in request.FILES:
        comm.cover_image = request.FILES['cover_image']
    comm.save()
    return Response(CommunitySerializer(comm, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([IsAdminStaff])
def admin_community_members(request, community_id):
    memberships = CommunityMembership.objects.filter(community_id=community_id).select_related('user', 'community')
    return Response(CommunityMembershipSerializer(memberships, many=True).data)


@api_view(['PATCH'])
@permission_classes([IsAdminStaff])
def admin_membership_update(request, membership_id):
    try:
        m = CommunityMembership.objects.get(pk=membership_id)
    except CommunityMembership.DoesNotExist:
        return Response({'error': 'Membership not found.'}, status=404)

    if 'status' in request.data and request.data['status'] in ('approved', 'pending', 'rejected'):
        m.status = request.data['status']
    if 'role' in request.data and request.data['role'] in ('member', 'moderator', 'admin'):
        m.role = request.data['role']
    m.save()
    return Response(CommunityMembershipSerializer(m).data)


@api_view(['GET'])
@permission_classes([IsAdminStaff])
def admin_moderation_queue(request):
    reports = Report.objects.select_related('reporter').order_by('-created_at')
    questions = Question.objects.select_related('user', 'answered_by').order_by('-created_at')
    return Response({
        'reports': ReportSerializer(reports, many=True).data,
        'questions': QuestionSerializer(questions, many=True).data,
    })


@api_view(['PATCH'])
@permission_classes([IsAdminStaff])
def admin_report_update(request, report_id):
    try:
        rep = Report.objects.get(pk=report_id)
    except Report.DoesNotExist:
        return Response({'error': 'Report not found.'}, status=404)
    if request.data.get('status') in ('pending', 'resolved', 'dismissed'):
        rep.status = request.data['status']
        rep.save()
    return Response(ReportSerializer(rep).data)


@api_view(['PATCH'])
@permission_classes([IsAdminStaff])
def admin_question_update(request, question_id):
    try:
        q = Question.objects.get(pk=question_id)
    except Question.DoesNotExist:
        return Response({'error': 'Question not found.'}, status=404)
    if 'answer_text' in request.data:
        q.answer_text = request.data['answer_text']
        q.answered_by = request.user
        q.answered_at = timezone.now()
    if 'is_approved' in request.data:
        q.is_approved = bool(request.data['is_approved'])
    q.save()
    return Response(QuestionSerializer(q).data)


# ─────────────────────────────────────────────────────────────────
# 4. EVENTS MANAGEMENT
# ─────────────────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAdminStaff])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_events_list_create(request):
    if request.method == 'GET':
        events = Event.objects.all().order_by('-start_time')
        return Response(EventDetailSerializer(events, many=True, context={'request': request}).data)

    data = request.data
    title = (data.get('title') or '').strip()
    if not title or not data.get('start_time') or not data.get('end_time'):
        return Response({'error': 'Title, start_time, and end_time are required.'}, status=400)

    status_val = data.get('status', 'published')
    is_pub = status_val == 'published' or str(data.get('is_published', 'true')).lower() in ('true', '1', 'yes')
    if status_val == 'draft':
        is_pub = False

    event = Event.objects.create(
        title=title,
        slug=_unique_slug(Event, data.get('slug') or title),
        event_type=data.get('event_type', 'webinar'),
        speaker_name=data.get('speaker_name', 'TBA'),
        speaker_title=data.get('speaker_title', ''),
        start_time=data.get('start_time'),
        end_time=data.get('end_time'),
        registration_deadline=data.get('registration_deadline') or None,
        max_participants=int(data['max_participants']) if data.get('max_participants') else None,
        venue=data.get('venue', 'Virtual Live Stream'),
        meeting_url=data.get('meeting_url', ''),
        description=data.get('description', ''),
        agenda=data.get('agenda', ''),
        recording_url=data.get('recording_url', ''),
        status=status_val,
        is_published=is_pub,
        banner_image=request.FILES.get('banner_image'),
    )
    return Response(EventDetailSerializer(event, context={'request': request}).data, status=drf_status.HTTP_201_CREATED)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAdminStaff])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_event_detail(request, event_id):
    try:
        event = Event.objects.get(pk=event_id)
    except Event.DoesNotExist:
        return Response({'error': 'Event not found.'}, status=404)

    if request.method == 'DELETE':
        event.delete()
        return Response({'message': 'Event deleted.'})

    data = request.data
    for field in ('title', 'event_type', 'speaker_name', 'speaker_title', 'start_time', 'end_time', 'venue', 'meeting_url', 'description', 'agenda', 'recording_url'):
        if field in data:
            setattr(event, field, data.get(field))
    if 'registration_deadline' in data:
        event.registration_deadline = data.get('registration_deadline') or None
    if 'max_participants' in data:
        event.max_participants = int(data['max_participants']) if data.get('max_participants') else None
    if 'status' in data and data.get('status') in ('published', 'draft', 'cancelled'):
        event.status = data.get('status')
        if event.status == 'draft':
            event.is_published = False
        elif event.status == 'published':
            event.is_published = True
    if 'is_published' in data:
        event.is_published = str(data.get('is_published')).lower() in ('true', '1', 'yes')
    if 'banner_image' in request.FILES:
        event.banner_image = request.FILES['banner_image']

    event.save()
    return Response(EventDetailSerializer(event, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([IsAdminStaff])
def admin_event_registrations(request, event_id):
    regs = Registration.objects.filter(event_id=event_id).select_related('user').order_by('-registered_at')
    data = [{
        'id': r.id,
        'user_id': r.user.id,
        'username': r.user.username,
        'email': r.user.email,
        'role': r.user.get_role_display(),
        'institution': r.user.institution,
        'registered_at': r.registered_at,
        'attended': r.attended,
        'certificate_issued': r.certificate_issued,
    } for r in regs]
    return Response(data)


# ─────────────────────────────────────────────────────────────────
# 5. USER MANAGEMENT (Zero password/hash exposure)
# ─────────────────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAdminStaff])
def admin_users_list(request):
    users = User.objects.all().order_by('-date_joined')
    search = request.GET.get('search')
    role = request.GET.get('role')
    active = request.GET.get('active')
    if search:
        users = users.filter(
            Q(username__icontains=search)
            | Q(email__icontains=search)
            | Q(institution__icontains=search)
            | Q(country__icontains=search)
        )
    if role and role != 'all':
        users = users.filter(role=role)
    if active == 'true':
        users = users.filter(is_active=True)
    elif active == 'false':
        users = users.filter(is_active=False)

    now = timezone.now()
    seven_days_ago = now - timedelta(days=7)

    items = []
    for u in users:
        regs = list(u.event_registrations.select_related('event').values(
            'id', 'event_id', 'event__title', 'registered_at', 'attended'
        ))
        comms = list(u.community_memberships.select_related('community').values(
            'id', 'community_id', 'community__name', 'role', 'status', 'joined_at'
        ))
        items.append({
            'id': u.id,
            'username': u.username,
            'email': u.email,
            'role': u.role,
            'role_display': u.get_role_display(),
            'institution': u.institution,
            'country': u.country,
            'bio': u.bio,
            'is_active': u.is_active,
            'is_staff': u.is_staff,
            'is_superuser': u.is_superuser,
            'newsletter_subscribed': u.newsletter_subscribed,
            'date_joined': u.date_joined,
            'last_login': u.last_login,
            'bookmarks_count': u.bookmarks.count(),
            'registrations_count': len(regs),
            'event_registrations': regs,
            'community_memberships': comms,
        })

    return Response({
        'summary': {
            'total_users': User.objects.count(),
            'active_users': User.objects.filter(is_active=True).count(),
            'inactive_users': User.objects.filter(is_active=False).count(),
            'new_last_7_days': User.objects.filter(date_joined__gte=seven_days_ago).count(),
        },
        'users': items,
    })


@api_view(['PATCH'])
@permission_classes([IsAdminStaff])
def admin_user_update(request, user_id):
    try:
        target = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return Response({'error': 'User not found.'}, status=404)

    data = request.data
    if 'is_active' in data:
        if target.id == request.user.id and not bool(data['is_active']):
            return Response({'error': 'You cannot deactivate your own active admin account.'}, status=400)
        target.is_active = bool(data['is_active'])
    if 'role' in data and data['role'] in dict(User.ROLE_CHOICES):
        target.role = data['role']
    if 'institution' in data:
        target.institution = data['institution']
    if 'country' in data:
        target.country = data['country']
    target.save()
    return Response({
        'id': target.id,
        'username': target.username,
        'role': target.role,
        'role_display': target.get_role_display(),
        'is_active': target.is_active,
        'institution': target.institution,
        'country': target.country,
    })


# ─────────────────────────────────────────────────────────────────
# 6. CONTENT MANAGEMENT (Topics, News/Announcements, Photos, Videos, Stories)
# ─────────────────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAdminStaff])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def admin_content_manage(request, content_type):
    if content_type == 'topics':
        if request.method == 'GET':
            return Response(TopicDetailSerializer(Topic.objects.all(), many=True).data)
        d = request.data
        title = (d.get('title') or '').strip()
        if not title:
            return Response({'error': 'Topic title required.'}, status=400)
        obj = Topic.objects.create(
            title=title,
            slug=_unique_slug(Topic, title),
            level=d.get('level', 'beginner'),
            overview=d.get('overview', ''),
            content=d.get('content', ''),
            estimated_read_time_min=int(d.get('estimated_read_time_min') or 5),
            is_published=str(d.get('is_published', 'true')).lower() in ('true', '1', 'yes'),
            is_featured=str(d.get('is_featured', 'false')).lower() in ('true', '1', 'yes'),
            image=request.FILES.get('image'),
        )
        return Response(TopicDetailSerializer(obj).data, status=drf_status.HTTP_201_CREATED)

    if content_type == 'news':
        if request.method == 'GET':
            items = [{
                'id': n.id, 'title': n.title, 'slug': n.slug, 'summary': n.summary,
                'content': n.content, 'category': n.category, 'source': n.source,
                'url': n.url, 'published_date': n.published_date,
                'is_published': n.is_published, 'is_featured': n.is_featured,
                'is_announcement': n.is_announcement,
            } for n in NewsItem.objects.all()]
            return Response(items)
        d = request.data
        title = (d.get('title') or '').strip()
        if not title:
            return Response({'error': 'Title required.'}, status=400)
        n = NewsItem.objects.create(
            title=title,
            slug=_unique_slug(NewsItem, title),
            summary=d.get('summary', ''),
            content=d.get('content', ''),
            category=d.get('category', 'Scientific News'),
            source=d.get('source', 'PolarSphere Editorial'),
            url=d.get('url', ''),
            is_published=str(d.get('is_published', 'true')).lower() in ('true', '1', 'yes'),
            is_featured=str(d.get('is_featured', 'false')).lower() in ('true', '1', 'yes'),
            is_announcement=str(d.get('is_announcement', 'false')).lower() in ('true', '1', 'yes'),
        )
        return Response({'id': n.id, 'title': n.title, 'is_published': n.is_published}, status=drf_status.HTTP_201_CREATED)

    if content_type == 'videos':
        if request.method == 'GET':
            return Response(VideoSerializer(Video.objects.all(), many=True, context={'request': request}).data)
        d = request.data
        title = (d.get('title') or '').strip()
        if not title or not d.get('video_url'):
            return Response({'error': 'Title and video_url required.'}, status=400)
        v = Video.objects.create(
            title=title,
            category=d.get('category', 'webinars'),
            video_url=d.get('video_url'),
            duration_minutes=int(d.get('duration_minutes') or 15),
            description=d.get('description', ''),
            is_published=str(d.get('is_published', 'true')).lower() in ('true', '1', 'yes'),
            is_featured=str(d.get('is_featured', 'false')).lower() in ('true', '1', 'yes'),
        )
        return Response(VideoSerializer(v, context={'request': request}).data, status=drf_status.HTTP_201_CREATED)

    if content_type == 'photos':
        if request.method == 'GET':
            return Response(PhotoSerializer(Photo.objects.all(), many=True, context={'request': request}).data)
        d = request.data
        title = (d.get('title') or '').strip()
        if not title or 'image' not in request.FILES:
            return Response({'error': 'Title and image file are required.'}, status=400)
        p = Photo.objects.create(
            title=title,
            category=d.get('category', 'expeditions'),
            image=request.FILES['image'],
            caption=d.get('caption', ''),
            photographer=d.get('photographer', ''),
            location=d.get('location', ''),
            is_published=str(d.get('is_published', 'true')).lower() in ('true', '1', 'yes'),
            is_featured=str(d.get('is_featured', 'false')).lower() in ('true', '1', 'yes'),
        )
        return Response(PhotoSerializer(p, context={'request': request}).data, status=drf_status.HTTP_201_CREATED)

    if content_type == 'stories':
        if request.method == 'GET':
            return Response(StoryListSerializer(Story.objects.all(), many=True, context={'request': request}).data)
        return Response({'error': 'Use Django admin or PATCH to edit stories.'}, status=400)

    return Response({'error': 'Invalid content type.'}, status=400)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAdminStaff])
def admin_content_item(request, content_type, item_id):
    model_map = {
        'topics': Topic,
        'news': NewsItem,
        'videos': Video,
        'photos': Photo,
        'stories': Story,
    }
    cls = model_map.get(content_type)
    if not cls:
        return Response({'error': 'Invalid content type.'}, status=400)

    try:
        obj = cls.objects.get(pk=item_id)
    except cls.DoesNotExist:
        return Response({'error': 'Item not found.'}, status=404)

    if request.method == 'DELETE':
        obj.delete()
        return Response({'message': 'Deleted.'})

    for field in ('is_published', 'is_featured', 'is_announcement'):
        if field in request.data and hasattr(obj, field):
            setattr(obj, field, bool(request.data[field]))
    for field in ('title', 'summary', 'content', 'overview', 'level', 'category', 'description', 'video_url'):
        if field in request.data and hasattr(obj, field):
            setattr(obj, field, request.data[field])
    obj.save()
    return Response({'id': obj.id, 'is_published': getattr(obj, 'is_published', True), 'is_featured': getattr(obj, 'is_featured', False)})


# ─────────────────────────────────────────────────────────────────
# 7. ANALYTICS DASHBOARD
# ─────────────────────────────────────────────────────────────────
@api_view(['GET'])
@permission_classes([IsAdminStaff])
def admin_analytics(request):
    days = request.GET.get('days', '30')
    now = timezone.now()
    since = None
    if days in ('7', '30', '90'):
        since = now - timedelta(days=int(days))

    users_qs = User.objects.all()
    logins_qs = User.objects.filter(last_login__isnull=False)
    papers_qs = Paper.objects.all()
    regs_qs = Registration.objects.all()
    if since:
        users_qs = users_qs.filter(date_joined__gte=since)
        logins_qs = logins_qs.filter(last_login__gte=since)
        papers_qs = papers_qs.filter(created_at__gte=since)
        regs_qs = regs_qs.filter(registered_at__gte=since)

    user_growth = list(
        users_qs.annotate(day=TruncDate('date_joined'))
        .values('day')
        .annotate(count=Count('id'))
        .order_by('day')
    )
    login_activity = list(
        logins_qs.annotate(day=TruncDate('last_login'))
        .values('day')
        .annotate(count=Count('id'))
        .order_by('day')
    )
    recent_logins = [
        {
            'id': u.id,
            'username': u.username,
            'role': u.get_role_display(),
            'institution': u.institution,
            'is_staff': u.is_staff,
            'last_login': u.last_login.isoformat() if u.last_login else None,
        }
        for u in User.objects.filter(last_login__isnull=False).order_by('-last_login')[:8]
    ]
    user_roles = list(
        User.objects.values('role').annotate(count=Count('id')).order_by('-count')
    )
    paper_by_year = list(
        Paper.objects.values('year').annotate(count=Count('id')).order_by('year')
    )
    paper_by_category = list(
        Paper.objects.values('category__name').annotate(count=Count('id')).order_by('-count')
    )
    most_viewed_papers = list(
        Paper.objects.order_by('-view_count', '-download_count').values(
            'id', 'title', 'view_count', 'download_count', 'status'
        )[:6]
    )
    community_stats = list(
        Community.objects.annotate(
            members=Count('memberships', filter=Q(memberships__status='approved'), distinct=True),
            threads_count=Count('threads', distinct=True),
        ).values('id', 'name', 'category', 'members', 'threads_count').order_by('-members')[:6]
    )
    event_participation = list(
        Event.objects.annotate(
            registrations_count=Count('registrations', distinct=True)
        ).values('id', 'title', 'event_type', 'registrations_count', 'max_participants').order_by('-registrations_count')[:6]
    )

    return Response({
        'days_filter': days,
        'users_summary': {
            'total_users': User.objects.count(),
            'active_users': User.objects.filter(is_active=True).count(),
            'logged_in_total': User.objects.filter(last_login__isnull=False).count(),
            'logged_in_24h': User.objects.filter(last_login__gte=now - timedelta(hours=24)).count(),
            'logged_in_in_period': logins_qs.count(),
            'active_sessions': Session.objects.filter(expire_date__gte=now).count(),
        },
        'user_growth': [{'date': str(x['day']), 'count': x['count']} for x in user_growth],
        'login_activity': [{'date': str(x['day']), 'count': x['count']} for x in login_activity],
        'recent_logins': recent_logins,
        'user_roles': user_roles,
        'paper_by_year': paper_by_year,
        'paper_by_category': [{'category': x['category__name'], 'count': x['count']} for x in paper_by_category],
        'most_viewed_papers': most_viewed_papers,
        'most_active_communities': community_stats,
        'event_participation': event_participation,
        'engagement': {
            'total_threads': Thread.objects.count(),
            'total_questions': Question.objects.count(),
            'total_registrations_in_period': regs_qs.count(),
            'total_papers_in_period': papers_qs.count(),
        },
    })


# ─────────────────────────────────────────────────────────────────
# 8. SYSTEM & EXTERNAL API HEALTH CHECKS (Real live connectivity)
# ─────────────────────────────────────────────────────────────────
def _probe_http(name, url, headers=None, timeout=6):
    t0 = time.monotonic()
    try:
        res = requests.get(url, headers=headers or {'User-Agent': 'PolarSphere-HealthCheck/1.0'}, timeout=timeout)
        ms = round((time.monotonic() - t0) * 1000)
        if 200 <= res.status_code < 300:
            return {'service': name, 'status': 'Operational', 'http_code': res.status_code, 'latency_ms': ms}
        return {'service': name, 'status': 'Degraded', 'http_code': res.status_code, 'latency_ms': ms}
    except requests.exceptions.RequestException as exc:
        ms = round((time.monotonic() - t0) * 1000)
        return {'service': name, 'status': 'Unavailable', 'http_code': None, 'latency_ms': ms, 'detail': type(exc).__name__}


@api_view(['GET'])
@permission_classes([IsAdminStaff])
def admin_system_health(request):
    # 1. Database live check
    db_t0 = time.monotonic()
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        db_ms = round((time.monotonic() - db_t0) * 1000)
        db_status = {
            'service': 'SQLite Database Engine',
            'status': 'Operational',
            'latency_ms': db_ms,
            'detail': f"{User.objects.count()} users · {Paper.objects.count()} papers · {SeaIceReading.objects.count()} sea-ice · {TemperatureReading.objects.count()} temp",
        }
    except Exception as exc:
        db_status = {'service': 'SQLite Database Engine', 'status': 'Unavailable', 'detail': str(exc)}

    # 2. NASA Earthdata CMR (uses token presence in headers cleanly without exposing value)
    nasa_token = os.getenv('NASA_EARTHDATA_TOKEN')
    nasa_headers = {'Accept': 'application/json', 'User-Agent': 'PolarSphere-HealthCheck/1.0'}
    if nasa_token:
        nasa_headers['Authorization'] = f'Bearer {nasa_token}'
    nasa_cmr = _probe_http(
        'NASA Earthdata CMR',
        'https://cmr.earthdata.nasa.gov/search/granules.json?short_name=MOD10A1&page_size=1',
        headers=nasa_headers,
    )
    nasa_cmr['credential_configured'] = bool(nasa_token)

    # 3. NASA GISS GISTEMP v4
    nasa_gistemp = _probe_http(
        'NASA GISS GISTEMP v4',
        'https://data.giss.nasa.gov/gistemp/tabledata_v4/ZonAnn.Ts+dSST.csv',
    )

    # 4. Copernicus CDS
    cds_key = os.getenv('COPERNICUS_CDS_KEY')
    cds_res = _probe_http(
        'Copernicus Climate Data Store (CDS)',
        'https://cds.climate.copernicus.eu/api/catalogue/v1',
        headers={'PRIVATE-TOKEN': cds_key} if cds_key else None,
    )
    cds_res['credential_configured'] = bool(cds_key)

    # 5. NOAA Climate at a Glance
    noaa_res = _probe_http(
        'NOAA NCEI Climate at a Glance',
        'https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/global/time-series/globe/land_ocean/all/1/1850-2025.json',
    )

    # 6. NSIDC
    nsidc_res = _probe_http(
        'National Snow & Ice Data Center (NSIDC)',
        'https://nsidc.org/data/seaice_index',
    )

    return Response({
        'checked_at': timezone.now().isoformat(),
        'django_backend': {
            'service': 'Django REST Backend',
            'status': 'Operational',
            'detail': 'Session + CSRF Auth · Argon2id Hashing · REST API Active',
        },
        'database': db_status,
        'external_apis': [nasa_cmr, nasa_gistemp, cds_res, noaa_res, nsidc_res],
        'data_source_logs': [
            {
                'id': log.id,
                'dataset_name': log.dataset_name,
                'provider': log.provider,
                'status': log.status,
                'record_count': log.record_count,
                'last_updated': log.last_updated,
            }
            for log in DataSourceLog.objects.all()
        ],
    })


# ─────────────────────────────────────────────────────────────────
# 9. MODULE 5: POLAR RESEARCH LIBRARY MANAGEMENT
# ─────────────────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAdminStaff])
def admin_research_resources(request):
    if request.method == 'GET':
        qs = ResearchResource.objects.all()
        status_f = request.GET.get('status')
        if status_f and status_f != 'all':
            qs = qs.filter(status=status_f)
        return Response(ResearchResourceSerializer(qs, many=True).data)

    d = request.data
    title = (d.get('title') or '').strip()
    article_url = (d.get('article_url') or '').strip()
    if not title or not article_url:
        return Response({'error': 'Title and article_url are required.'}, status=400)

    topics = d.get('topics') or []
    if isinstance(topics, str):
        topics = [t.strip() for t in topics.split(',') if t.strip()]

    obj = ResearchResource.objects.create(
        title=title,
        slug=_unique_slug(ResearchResource, d.get('slug') or title),
        authors=d.get('authors', ''),
        publisher=d.get('publisher', 'Scientific Publisher'),
        journal=d.get('journal', ''),
        year=int(d.get('year') or 2026),
        region=d.get('region', 'both'),
        category=d.get('category', 'Polar Science'),
        topics=topics,
        abstract=d.get('abstract', ''),
        keywords=d.get('keywords', ''),
        doi=d.get('doi', ''),
        article_url=article_url,
        pdf_url=d.get('pdf_url', ''),
        is_open_access=bool(d.get('is_open_access', True)),
        pdf_available=bool(d.get('pdf_url')),
        status=d.get('status', 'published'),
        is_featured=bool(d.get('is_featured', False)),
        last_verified_at=timezone.now(),
    )
    return Response(ResearchResourceSerializer(obj).data, status=drf_status.HTTP_201_CREATED)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAdminStaff])
def admin_research_resource_detail(request, resource_id):
    try:
        obj = ResearchResource.objects.get(pk=resource_id)
    except ResearchResource.DoesNotExist:
        return Response({'error': 'Research resource not found.'}, status=404)

    if request.method == 'DELETE':
        obj.delete()
        return Response({'message': 'Deleted.'})

    d = request.data
    for f in ('title', 'authors', 'publisher', 'journal', 'region', 'category', 'abstract', 'keywords', 'doi', 'article_url', 'pdf_url', 'status'):
        if f in d:
            setattr(obj, f, d[f])
    if 'year' in d and d['year']:
        obj.year = int(d['year'])
    if 'topics' in d:
        t = d['topics']
        obj.topics = [x.strip() for x in t.split(',') if x.strip()] if isinstance(t, str) else t
    for bf in ('is_open_access', 'pdf_available', 'is_featured'):
        if bf in d:
            setattr(obj, bf, bool(d[bf]))
    obj.save()
    return Response(ResearchResourceSerializer(obj).data)


@api_view(['POST'])
@permission_classes([IsAdminStaff])
def admin_research_resource_verify(request, resource_id):
    try:
        obj = ResearchResource.objects.get(pk=resource_id)
    except ResearchResource.DoesNotExist:
        return Response({'error': 'Not found.'}, status=404)

    article_status = None
    pdf_status = None
    try:
        r = requests.head(obj.article_url, headers={'User-Agent': 'PolarSphere/2.0'}, timeout=8, allow_redirects=True)
        article_status = r.status_code
    except requests.exceptions.RequestException:
        article_status = 0
    if obj.pdf_url:
        try:
            rp = requests.head(obj.pdf_url, headers={'User-Agent': 'PolarSphere/2.0'}, timeout=8, allow_redirects=True)
            pdf_status = rp.status_code
        except requests.exceptions.RequestException:
            pdf_status = 0

    obj.last_verified_at = timezone.now()
    obj.save()
    return Response({
        'id': obj.id,
        'article_http_status': article_status,
        'pdf_http_status': pdf_status,
        'last_verified_at': obj.last_verified_at,
    })


# ─────────────────────────────────────────────────────────────────
# 10. MODULE 5: CLIMATE DATASET CATALOGUE MANAGEMENT
# ─────────────────────────────────────────────────────────────────
@api_view(['GET', 'POST'])
@permission_classes([IsAdminStaff])
def admin_climate_datasets(request):
    if request.method == 'GET':
        return Response(ClimateDatasetSerializer(ClimateDataset.objects.all(), many=True).data)

    d = request.data
    title = (d.get('title') or '').strip()
    official_url = (d.get('official_url') or '').strip()
    if not title or not official_url:
        return Response({'error': 'Title and official_url are required.'}, status=400)

    vars_list = d.get('variables_available') or []
    if isinstance(vars_list, str):
        vars_list = [v.strip() for v in vars_list.split(',') if v.strip()]

    obj = ClimateDataset.objects.create(
        title=title,
        slug=_unique_slug(ClimateDataset, d.get('slug') or title),
        provider=d.get('provider', ''),
        dataset_type=d.get('dataset_type', 'observation'),
        description=d.get('description', ''),
        variables_available=vars_list,
        geographic_coverage=d.get('geographic_coverage', 'Global'),
        temporal_coverage=d.get('temporal_coverage', ''),
        spatial_resolution=d.get('spatial_resolution', ''),
        temporal_resolution=d.get('temporal_resolution', ''),
        file_formats=d.get('file_formats', 'CSV, NetCDF'),
        license_info=d.get('license_info', 'Open Scientific Data'),
        attribution_text=d.get('attribution_text', ''),
        official_url=official_url,
        documentation_url=d.get('documentation_url', ''),
        sample_download_url=d.get('sample_download_url', ''),
        requires_auth_or_catalogue=bool(d.get('requires_auth_or_catalogue', False)),
        access_procedure=d.get('access_procedure', ''),
        doi=d.get('doi', ''),
        last_verified_date=timezone.now().date(),
        is_active=bool(d.get('is_active', True)),
        is_featured=bool(d.get('is_featured', False)),
    )
    return Response(ClimateDatasetSerializer(obj).data, status=drf_status.HTTP_201_CREATED)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAdminStaff])
def admin_climate_dataset_detail(request, dataset_id):
    try:
        obj = ClimateDataset.objects.get(pk=dataset_id)
    except ClimateDataset.DoesNotExist:
        return Response({'error': 'Dataset not found.'}, status=404)

    if request.method == 'DELETE':
        obj.delete()
        return Response({'message': 'Deleted.'})

    d = request.data
    for f in ('title', 'provider', 'dataset_type', 'description', 'geographic_coverage', 'temporal_coverage', 'spatial_resolution', 'temporal_resolution', 'file_formats', 'license_info', 'attribution_text', 'official_url', 'documentation_url', 'sample_download_url', 'access_procedure', 'doi'):
        if f in d:
            setattr(obj, f, d[f])
    if 'variables_available' in d:
        v = d['variables_available']
        obj.variables_available = [x.strip() for x in v.split(',') if x.strip()] if isinstance(v, str) else v
    for bf in ('requires_auth_or_catalogue', 'is_active', 'is_featured'):
        if bf in d:
            setattr(obj, bf, bool(d[bf]))
    obj.save()
    return Response(ClimateDatasetSerializer(obj).data)
