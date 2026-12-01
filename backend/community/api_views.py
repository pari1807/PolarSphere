from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status as drf_status
from django.db.models import F
from .models import Community, CommunityMembership, Thread, Comment, Question, Poll, Choice, Vote, Report
from .serializers import (
    CommunitySerializer,
    ThreadListSerializer, ThreadDetailSerializer,
    QuestionSerializer, PollSerializer,
)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_communities(request):
    communities = Community.objects.filter(is_published=True)
    category = request.GET.get('category')
    if category:
        communities = communities.filter(category__iexact=category)
    return Response(CommunitySerializer(communities, many=True, context={'request': request}).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_join_community(request, community_id):
    try:
        community = Community.objects.get(pk=community_id, is_published=True)
    except Community.DoesNotExist:
        return Response({'error': 'Community not found.'}, status=404)

    if community.membership_policy == 'invite':
        return Response({'error': 'This community is invite-only.'}, status=403)

    existing = CommunityMembership.objects.filter(community=community, user=request.user).first()
    if existing:
        return Response({'status': existing.status, 'message': f'Membership status: {existing.status}.'})

    initial_status = 'approved' if community.membership_policy == 'open' else 'pending'
    m = CommunityMembership.objects.create(community=community, user=request.user, status=initial_status)
    return Response({
        'status': m.status,
        'message': 'Joined community!' if initial_status == 'approved' else 'Membership request submitted for approval.',
    }, status=drf_status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_threads(request):
    threads = Thread.objects.select_related('author').all()
    category = request.GET.get('category')
    if category:
        threads = threads.filter(category=category)
    return Response(ThreadListSerializer(threads, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_thread_detail(request, thread_id):
    try:
        thread = Thread.objects.select_related('author').get(pk=thread_id)
    except Thread.DoesNotExist:
        return Response({'error': 'Thread not found.'}, status=404)
    return Response(ThreadDetailSerializer(thread).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_create_thread(request):
    from django.utils.text import slugify
    title = (request.data.get('title') or '').strip()
    content = (request.data.get('content') or '').strip()
    category = request.data.get('category', 'General Science')
    community_id = request.data.get('community')
    if not title or not content:
        return Response({'error': 'Title and content are required.'}, status=400)
    base = slugify(title)[:240] or 'thread'
    slug = base
    idx = 1
    while Thread.objects.filter(slug=slug).exists():
        slug = f"{base}-{idx}"
        idx += 1
    thread = Thread.objects.create(
        title=title,
        slug=slug,
        author=request.user,
        category=category,
        content=content,
        community_id=community_id or None,
    )
    return Response(ThreadListSerializer(thread).data, status=drf_status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_create_comment(request, thread_id):
    try:
        thread = Thread.objects.get(pk=thread_id)
    except Thread.DoesNotExist:
        return Response({'error': 'Thread not found.'}, status=404)

    if thread.is_locked:
        return Response({'error': 'Thread is locked.'}, status=403)

    content = request.data.get('content', '')
    parent_id = request.data.get('parent')

    comment = Comment.objects.create(
        thread=thread, author=request.user,
        content=content, parent_id=parent_id,
    )
    return Response({
        'id': comment.id, 'content': comment.content,
        'author_name': request.user.username,
        'created_at': comment.created_at,
    }, status=drf_status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_questions(request):
    questions = Question.objects.filter(is_approved=True).select_related('user', 'answered_by')
    return Response(QuestionSerializer(questions, many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_ask_question(request):
    question_text = request.data.get('question_text', '')
    topic = request.data.get('topic', 'Polar Dynamics')
    q = Question.objects.create(user=request.user, question_text=question_text, topic=topic)
    return Response({
        'id': q.id,
        'message': 'Question submitted for review.',
    }, status=drf_status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_polls(request):
    polls = Poll.objects.filter(is_active=True).prefetch_related('choices')
    return Response(PollSerializer(polls, many=True, context={'request': request}).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_vote_poll(request, poll_id):
    try:
        poll = Poll.objects.get(pk=poll_id, is_active=True)
    except Poll.DoesNotExist:
        return Response({'error': 'Poll not found.'}, status=404)

    if Vote.objects.filter(user=request.user, poll=poll).exists():
        return Response({'error': 'Already voted.'}, status=400)

    choice_id = request.data.get('choice_id')
    try:
        choice = Choice.objects.get(pk=choice_id, poll=poll)
    except Choice.DoesNotExist:
        return Response({'error': 'Invalid choice.'}, status=400)

    Vote.objects.create(user=request.user, poll=poll, choice=choice)
    Choice.objects.filter(pk=choice_id).update(votes_count=F('votes_count') + 1)

    poll.refresh_from_db()
    return Response(PollSerializer(poll, context={'request': request}).data)
