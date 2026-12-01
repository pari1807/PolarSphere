from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status as drf_status
from .models import Topic, Quiz, QuizQuestion, Attempt
from .serializers import (
    TopicListSerializer, TopicDetailSerializer,
    QuizQuestionSerializer, QuizQuestionResultSerializer,
    AttemptSerializer,
)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_topics(request):
    topics = Topic.objects.filter(is_published=True)
    level = request.GET.get('level')
    if level:
        topics = topics.filter(level=level)
    return Response(TopicListSerializer(topics, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_topic_detail(request, topic_id):
    try:
        topic = Topic.objects.get(pk=topic_id)
    except Topic.DoesNotExist:
        return Response({'error': 'Topic not found.'}, status=404)
    return Response(TopicDetailSerializer(topic).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_quiz_questions(request, topic_id):
    try:
        quiz = Quiz.objects.get(topic_id=topic_id)
    except Quiz.DoesNotExist:
        return Response({'error': 'No quiz for this topic.'}, status=404)
    questions = quiz.questions.all()
    return Response({
        'quiz_id': quiz.id,
        'title': quiz.title,
        'passing_score': quiz.passing_score_percent,
        'questions': QuizQuestionSerializer(questions, many=True).data,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_submit_quiz(request, topic_id):
    try:
        quiz = Quiz.objects.get(topic_id=topic_id)
    except Quiz.DoesNotExist:
        return Response({'error': 'No quiz for this topic.'}, status=404)

    answers = request.data.get('answers', {})  # {question_id: 'A'|'B'|'C'|'D'}
    questions = quiz.questions.all()
    total = questions.count()
    if total == 0:
        return Response({'error': 'No questions in this quiz.'}, status=400)

    correct = 0
    results = []
    for q in questions:
        user_answer = answers.get(str(q.id), '')
        is_correct = user_answer.upper() == q.correct_option
        if is_correct:
            correct += 1
        results.append({
            'question_id': q.id,
            'question_text': q.question_text,
            'your_answer': user_answer,
            'correct_answer': q.correct_option,
            'is_correct': is_correct,
            'explanation': q.explanation,
        })

    score = round(correct / total * 100, 1)
    passed = score >= quiz.passing_score_percent

    Attempt.objects.create(user=request.user, quiz=quiz, score_percent=score, passed=passed)

    return Response({
        'score': score,
        'passed': passed,
        'correct': correct,
        'total': total,
        'results': results,
    })
