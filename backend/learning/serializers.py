from rest_framework import serializers
from .models import Topic, Quiz, QuizQuestion, Attempt


class QuizQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizQuestion
        fields = [
            'id', 'question_text',
            'option_a', 'option_b', 'option_c', 'option_d',
        ]
        # Don't expose correct_option or explanation until after attempt


class QuizQuestionResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizQuestion
        fields = [
            'id', 'question_text',
            'option_a', 'option_b', 'option_c', 'option_d',
            'correct_option', 'explanation',
        ]


class QuizSerializer(serializers.ModelSerializer):
    questions_count = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'passing_score_percent', 'questions_count']

    def get_questions_count(self, obj):
        return obj.questions.count()


class TopicListSerializer(serializers.ModelSerializer):
    level_display = serializers.CharField(source='get_level_display', read_only=True)
    has_quiz = serializers.SerializerMethodField()

    class Meta:
        model = Topic
        fields = [
            'id', 'title', 'slug', 'level', 'level_display',
            'overview', 'image', 'estimated_read_time_min',
            'order', 'has_quiz',
        ]

    def get_has_quiz(self, obj):
        return hasattr(obj, 'quiz')


class TopicDetailSerializer(TopicListSerializer):
    quiz = QuizSerializer(read_only=True)

    class Meta(TopicListSerializer.Meta):
        fields = TopicListSerializer.Meta.fields + ['content', 'quiz']


class AttemptSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)

    class Meta:
        model = Attempt
        fields = ['id', 'quiz', 'quiz_title', 'score_percent', 'passed', 'attempted_at']
        read_only_fields = ['score_percent', 'passed', 'attempted_at']
