from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status as drf_status
from django.db.models import Q
from .models import Category, Paper, Bookmark
from .serializers import CategorySerializer, PaperListSerializer, PaperDetailSerializer


@api_view(['GET'])
@permission_classes([AllowAny])
def api_categories(request):
    cats = Category.objects.all()
    return Response(CategorySerializer(cats, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def api_papers(request):
    papers = Paper.objects.select_related('category').all()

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
@permission_classes([AllowAny])
def api_paper_detail(request, paper_id):
    try:
        paper = Paper.objects.select_related('category').get(pk=paper_id)
    except Paper.DoesNotExist:
        return Response({'error': 'Paper not found.'}, status=404)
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
