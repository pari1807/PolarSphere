from rest_framework import status as drf_status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import get_user_model, login, logout
from django.db.models import Count
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie
from .authentication import issue_auth_token
from .serializers import RegisterSerializer, LoginSerializer, UserProfileSerializer


@api_view(['GET'])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def api_csrf(request):
    """Issues and returns a CSRF token for separate-origin React dev & production clients."""
    return Response({'csrfToken': get_token(request)})


@api_view(['POST'])
@permission_classes([AllowAny])
def api_register(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    login(request, user)
    return Response({
        'user': _serialize_auth_user(user),
        'token': issue_auth_token(user),
        'csrfToken': get_token(request),
        'message': f'Welcome to PolarSphere, {user.username}!',
    }, status=drf_status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def api_login(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data['user']
    login(request, user)
    return Response({
        'user': _serialize_auth_user(user),
        'token': issue_auth_token(user),
        'csrfToken': get_token(request),
        'message': 'Signed in successfully.',
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_logout(request):
    logout(request)
    return Response({'message': 'Signed out.', 'csrfToken': get_token(request)})


def _serialize_auth_user(user):
    User = get_user_model()
    annotated = (
        User.objects.filter(pk=user.pk)
        .annotate(
            _bookmarks_count=Count('bookmarks', distinct=True),
            _registrations_count=Count('event_registrations', distinct=True),
        )
        .first()
    ) or user
    return UserProfileSerializer(annotated).data


@api_view(['GET'])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def api_me(request):
    token = get_token(request)
    if request.user.is_authenticated:
        return Response({
            'authenticated': True,
            'user': _serialize_auth_user(request.user),
            'token': issue_auth_token(request.user),
            'csrfToken': token,
        })
    return Response({'authenticated': False, 'user': None, 'csrfToken': token})


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def api_update_profile(request):
    serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response({'user': serializer.data, 'message': 'Profile updated.'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_user_dashboard(request):
    """Returns live database-backed activity and latest published updates for the user dashboard."""
    from django.db.models import Count, Q
    from research.models import Bookmark, Paper
    from events.models import Registration, Event
    from community.models import Community, CommunityMembership
    from core.models import NewsItem

    user = request.user
    bookmarks = [
        {
            'id': b.id,
            'paper_id': b.paper.id,
            'title': b.paper.title,
            'category': b.paper.category.name,
            'year': b.paper.year,
        }
        for b in Bookmark.objects.filter(user=user).select_related('paper', 'paper__category').order_by('-created_at')[:6]
    ]
    registrations = [
        {
            'id': r.id,
            'event_id': r.event.id,
            'title': r.event.title,
            'start_time': r.event.start_time,
            'venue': r.event.venue,
            'status': r.event.status,
            'meeting_url': r.event.meeting_url,
        }
        for r in Registration.objects.filter(user=user).select_related('event').order_by('-registered_at')[:6]
    ]
    memberships = [
        {
            'id': m.id,
            'community_id': m.community.id,
            'name': m.community.name,
            'category': m.community.category,
            'role': m.role,
            'status': m.status,
        }
        for m in CommunityMembership.objects.filter(user=user).select_related('community').order_by('-joined_at')[:6]
    ]
    latest_events = [
        {
            'id': e.id,
            'title': e.title,
            'start_time': e.start_time,
            'venue': e.venue,
            'type_display': e.get_event_type_display(),
            'status': e.status,
        }
        for e in Event.objects.filter(is_published=True).exclude(status='draft').order_by('-created_at')[:4]
    ]
    latest_communities = [
        {
            'id': c.id,
            'name': c.name,
            'category': c.category,
            'members_count': c.approved_members,
        }
        for c in Community.objects.filter(is_published=True)
        .annotate(approved_members=Count('memberships', filter=Q(memberships__status='approved')))
        .order_by('-created_at')[:4]
    ]
    latest_papers = [
        {
            'id': p.id,
            'title': p.title,
            'category': p.category.name,
            'year': p.year,
        }
        for p in Paper.objects.filter(status='published').select_related('category').order_by('-created_at')[:4]
    ]
    latest_news = [
        {
            'id': n.id,
            'title': n.title,
            'summary': n.summary,
            'is_announcement': n.is_announcement,
            'published_date': n.published_date,
        }
        for n in NewsItem.objects.filter(is_published=True).order_by('-published_date', '-id')[:4]
    ]

    return Response({
        'user': UserProfileSerializer(user).data,
        'bookmarks': bookmarks,
        'registrations': registrations,
        'memberships': memberships,
        'latest_events': latest_events,
        'latest_communities': latest_communities,
        'latest_papers': latest_papers,
        'latest_news': latest_news,
    })
