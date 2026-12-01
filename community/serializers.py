from rest_framework import serializers
from .models import Community, CommunityMembership, Thread, Comment, Question, Poll, Choice, Vote, Report


class CommunitySerializer(serializers.ModelSerializer):
    policy_display = serializers.CharField(source='get_membership_policy_display', read_only=True)
    members_count = serializers.SerializerMethodField()
    pending_requests_count = serializers.SerializerMethodField()
    membership_status = serializers.SerializerMethodField()

    class Meta:
        model = Community
        fields = [
            'id', 'name', 'slug', 'category', 'description', 'cover_image',
            'membership_policy', 'policy_display', 'is_published',
            'members_count', 'pending_requests_count', 'membership_status',
            'created_at', 'updated_at',
        ]

    def get_members_count(self, obj):
        return obj.memberships.filter(status='approved').count()

    def get_pending_requests_count(self, obj):
        return obj.memberships.filter(status='pending').count()

    def get_membership_status(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            m = obj.memberships.filter(user=request.user).first()
            return m.status if m else None
        return None


class CommunityMembershipSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    user_role = serializers.CharField(source='user.get_role_display', read_only=True)
    community_name = serializers.CharField(source='community.name', read_only=True)

    class Meta:
        model = CommunityMembership
        fields = ['id', 'community', 'community_name', 'user', 'username', 'email', 'user_role', 'role', 'status', 'joined_at']


class ReportSerializer(serializers.ModelSerializer):
    reporter_name = serializers.CharField(source='reporter.username', read_only=True)

    class Meta:
        model = Report
        fields = ['id', 'reporter', 'reporter_name', 'target_type', 'target_id', 'reason', 'status', 'created_at']


class CommentSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.username', read_only=True)
    replies = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'thread', 'author', 'author_name', 'content', 'parent', 'replies', 'created_at']
        read_only_fields = ['author']

    def get_replies(self, obj):
        if obj.replies.exists():
            return CommentSerializer(obj.replies.all(), many=True).data
        return []


class ThreadListSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.username', read_only=True)
    comments_count = serializers.SerializerMethodField()

    class Meta:
        model = Thread
        fields = [
            'id', 'title', 'slug', 'author', 'author_name',
            'category', 'is_pinned', 'is_locked',
            'comments_count', 'created_at', 'updated_at',
        ]
        read_only_fields = ['author']

    def get_comments_count(self, obj):
        return obj.comments.count()


class ThreadDetailSerializer(ThreadListSerializer):
    comments = serializers.SerializerMethodField()

    class Meta(ThreadListSerializer.Meta):
        fields = ThreadListSerializer.Meta.fields + ['content', 'comments']

    def get_comments(self, obj):
        top_level = obj.comments.filter(parent__isnull=True)
        return CommentSerializer(top_level, many=True).data


class QuestionSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    answered_by_name = serializers.CharField(source='answered_by.username', read_only=True, default=None)

    class Meta:
        model = Question
        fields = [
            'id', 'user', 'user_name', 'question_text', 'topic',
            'answer_text', 'answered_by', 'answered_by_name',
            'is_approved', 'created_at', 'answered_at',
        ]
        read_only_fields = ['user', 'answered_by', 'is_approved', 'answered_at']


class ChoiceSerializer(serializers.ModelSerializer):
    percentage = serializers.SerializerMethodField()

    class Meta:
        model = Choice
        fields = ['id', 'choice_text', 'votes_count', 'percentage']

    def get_percentage(self, obj):
        total = sum(c.votes_count for c in obj.poll.choices.all())
        if total == 0:
            return 0
        return round(obj.votes_count / total * 100, 1)


class PollSerializer(serializers.ModelSerializer):
    choices = ChoiceSerializer(many=True, read_only=True)
    has_voted = serializers.SerializerMethodField()
    total_votes = serializers.SerializerMethodField()

    class Meta:
        model = Poll
        fields = ['id', 'question', 'is_active', 'choices', 'has_voted', 'total_votes', 'created_at']

    def get_has_voted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Vote.objects.filter(user=request.user, poll=obj).exists()
        return False

    def get_total_votes(self, obj):
        return sum(c.votes_count for c in obj.choices.all())
