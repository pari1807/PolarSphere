from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status as drf_status
from django.db.models import Q, F
from .models import Category, Paper, Bookmark, ResearchResource
from .serializers import CategorySerializer, PaperListSerializer, PaperDetailSerializer, ResearchResourceSerializer


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_research_resources(request):
    qs = ResearchResource.objects.filter(status='published')
    region = request.GET.get('region')
    topic = request.GET.get('topic')
    search = request.GET.get('search')

    if region and region != 'all':
        if region in ('arctic', 'antarctic'):
            qs = qs.filter(Q(region=region) | Q(region='both'))
        else:
            qs = qs.filter(region=region)
    if search:
        qs = qs.filter(
            Q(title__icontains=search)
            | Q(authors__icontains=search)
            | Q(publisher__icontains=search)
            | Q(journal__icontains=search)
            | Q(keywords__icontains=search)
            | Q(abstract__icontains=search)
        )
    items = list(qs)
    if topic and topic != 'all':
        low = topic.lower()
        items = [
            it for it in items
            if any(low == t.lower() for t in (it.topics or []))
            or low in (it.category or '').lower()
            or low in (it.keywords or '').lower()
        ]
    return Response(ResearchResourceSerializer(items, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_research_resource_detail(request, resource_id):
    try:
        res = ResearchResource.objects.get(pk=resource_id, status='published')
    except ResearchResource.DoesNotExist:
        return Response({'error': 'Research publication not found.'}, status=404)
    return Response(ResearchResourceSerializer(res).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_research_resource_categories(request):
    return Response([
        'Arctic', 'Antarctic', 'Sea ice', 'Ice sheets',
        'Climate modelling', 'Remote sensing', 'Polar amplification', 'Climate projections',
    ])


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_categories(request):
    cats = Category.objects.all()
    return Response(CategorySerializer(cats, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_papers(request):
    papers = Paper.objects.select_related('category').filter(status='published')

    # Filters
    category = request.GET.get('category')
    level = request.GET.get('level')
    search = request.GET.get('search')
    featured = request.GET.get('featured')

    if category:
        papers = papers.filter(category__slug=category)
    if level:
        papers = papers.filter(reading_level=level)
    if search:
        papers = papers.filter(
            Q(title__icontains=search) |
            Q(authors__icontains=search) |
            Q(keywords__icontains=search) |
            Q(plain_summary__icontains=search)
        )
    if featured == 'true':
        papers = papers.filter(is_featured=True)

    serializer = PaperListSerializer(papers, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_paper_detail(request, paper_id):
    try:
        paper = Paper.objects.select_related('category').get(pk=paper_id)
    except Paper.DoesNotExist:
        return Response({'error': 'Paper not found.'}, status=404)
    if paper.status != 'published' and not (request.user.is_authenticated and (request.user.is_staff or request.user.is_superuser)):
        return Response({'error': 'Paper not found.'}, status=404)
    Paper.objects.filter(pk=paper_id).update(view_count=F('view_count') + 1)
    paper.refresh_from_db()
    return Response(PaperDetailSerializer(paper, context={'request': request}).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_toggle_bookmark(request, paper_id):
    try:
        paper = Paper.objects.get(pk=paper_id)
    except Paper.DoesNotExist:
        return Response({'error': 'Paper not found.'}, status=404)

    bookmark, created = Bookmark.objects.get_or_create(user=request.user, paper=paper)
    if not created:
        bookmark.delete()
        return Response({'bookmarked': False})
    return Response({'bookmarked': True}, status=drf_status.HTTP_201_CREATED)
