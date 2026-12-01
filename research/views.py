from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.core.paginator import Paginator
from .models import Paper, Category, Bookmark

def research_hub_view(request):
    category_slug = request.GET.get('category', '')
    reading_level = request.GET.get('level', '')
    query = request.GET.get('q', '').strip()

    papers_qs = Paper.objects.select_related('category').all()

    if category_slug:
        papers_qs = papers_qs.filter(category__slug=category_slug)
    if reading_level:
        papers_qs = papers_qs.filter(reading_level=reading_level)
    if query:
        papers_qs = papers_qs.filter(title__icontains=query) | papers_qs.filter(abstract__icontains=query) | papers_qs.filter(authors__icontains=query)

    paginator = Paginator(papers_qs, 9)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    categories = Category.objects.all()

    context = {
        'page_obj': page_obj,
        'categories': categories,
        'selected_category': category_slug,
        'selected_level': reading_level,
        'query': query,
        'total_count': papers_qs.count()
    }
    return render(request, 'research/hub.html', context)

def paper_detail_view(request, paper_id):
    paper = get_object_or_404(Paper.objects.select_related('category'), pk=paper_id)
    related_papers = Paper.objects.filter(category=paper.category).exclude(pk=paper.id)[:4]
    
    is_bookmarked = False
    if request.user.is_authenticated:
        is_bookmarked = Bookmark.objects.filter(user=request.user, paper=paper).exists()

    context = {
        'paper': paper,
        'related_papers': related_papers,
        'is_bookmarked': is_bookmarked,
    }
    return render(request, 'research/detail.html', context)

@login_required
def toggle_bookmark_view(request, paper_id):
    paper = get_object_or_404(Paper, pk=paper_id)
    bookmark, created = Bookmark.objects.get_or_create(user=request.user, paper=paper)
    if not created:
        bookmark.delete()
        messages.info(request, 'Removed from saved research.')
    else:
        messages.success(request, 'Paper saved to your dashboard!')
    return redirect('paper_detail', paper_id=paper.id)

def download_paper_pdf(request, paper_id):
    paper = get_object_or_404(Paper, pk=paper_id)
    paper.download_count += 1
    paper.save(update_fields=['download_count'])
    if paper.pdf_file:
        return redirect(paper.pdf_file.url)
    messages.info(request, 'Digital repository record noted. PDF file download simulated.')
    return redirect('paper_detail', paper_id=paper.id)
