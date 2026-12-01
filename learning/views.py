from django.shortcuts import render, get_object_or_404
from django.contrib.auth.decorators import login_required
from .models import Topic, Quiz, Attempt

def learning_hub_view(request):
    topics = Topic.objects.select_related('quiz').all()
    context = {
        'topics': topics
    }
    return render(request, 'learning/hub.html', context)

def topic_detail_view(request, topic_id):
    topic = get_object_or_404(Topic.objects.prefetch_related('quiz__questions'), pk=topic_id)
    quiz = getattr(topic, 'quiz', None)
    context = {
        'topic': topic,
        'quiz': quiz
    }
    return render(request, 'learning/topic.html', context)
