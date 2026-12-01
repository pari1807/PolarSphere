from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import Thread, Comment, Question, Poll, Choice, Vote

def community_hub_view(request):
    threads = Thread.objects.select_related('author').all()[:10]
    questions = Question.objects.filter(is_approved=True)[:8]
    active_poll = Poll.objects.filter(is_active=True).first()

    context = {
        'threads': threads,
        'questions': questions,
        'active_poll': active_poll
    }
    return render(request, 'community/hub.html', context)

@login_required
def ask_question_view(request):
    if request.method == 'POST':
        question_text = request.POST.get('question_text', '').strip()
        topic = request.POST.get('topic', 'General Polar Dynamics')
        if question_text:
            Question.objects.create(
                user=request.user,
                question_text=question_text,
                topic=topic,
                is_approved=True  # Auto-approve for demonstration
            )
            messages.success(request, 'Your question has been submitted to our polar scientist panel!')
            return redirect('community_hub')
    return redirect('community_hub')

@login_required
def vote_poll_view(request, poll_id):
    poll = get_object_or_404(Poll, pk=poll_id)
    choice_id = request.POST.get('choice')
    if choice_id:
        choice = get_object_or_404(Choice, pk=choice_id, poll=poll)
        if not Vote.objects.filter(user=request.user, poll=poll).exists():
            Vote.objects.create(user=request.user, poll=poll, choice=choice)
            choice.votes_count += 1
            choice.save()
            messages.success(request, 'Thank you for contributing your vote!')
        else:
            messages.info(request, 'You have already recorded your vote on this active survey.')
    return redirect('community_hub')
