from django.contrib import admin
from .models import Community, CommunityMembership, Thread, Comment, Question, Poll, Choice, Vote, Report


@admin.register(Community)
class CommunityAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'membership_policy', 'is_published', 'created_at')
    list_filter = ('category', 'membership_policy', 'is_published')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(CommunityMembership)
class CommunityMembershipAdmin(admin.ModelAdmin):
    list_display = ('community', 'user', 'role', 'status', 'joined_at')
    list_filter = ('status', 'role', 'community')


@admin.register(Thread)
class ThreadAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'category', 'is_pinned', 'is_locked', 'created_at')
    list_filter = ('category', 'is_pinned', 'is_locked')
    search_fields = ('title', 'content', 'author__username')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ('thread', 'author', 'created_at')
    search_fields = ('content', 'author__username')


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('topic', 'user', 'is_approved', 'answered_by', 'created_at', 'answered_at')
    list_filter = ('is_approved', 'topic')
    search_fields = ('question_text', 'answer_text', 'user__username')


class ChoiceInline(admin.TabularInline):
    model = Choice
    extra = 2


@admin.register(Poll)
class PollAdmin(admin.ModelAdmin):
    list_display = ('question', 'is_active', 'created_at')
    list_filter = ('is_active',)
    inlines = [ChoiceInline]


@admin.register(Vote)
class VoteAdmin(admin.ModelAdmin):
    list_display = ('user', 'poll', 'choice', 'voted_at')


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ('reporter', 'target_type', 'target_id', 'status', 'created_at')
    list_filter = ('status', 'target_type')
