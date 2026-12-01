from django.contrib import admin
from .models import Topic, Quiz, QuizQuestion, Attempt


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ('title', 'level', 'estimated_read_time_min', 'order')
    list_filter = ('level',)
    prepopulated_fields = {'slug': ('title',)}


class QuizQuestionInline(admin.TabularInline):
    model = QuizQuestion
    extra = 1


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ('title', 'topic', 'passing_score_percent')
    inlines = [QuizQuestionInline]


@admin.register(Attempt)
class AttemptAdmin(admin.ModelAdmin):
    list_display = ('user', 'quiz', 'score_percent', 'passed', 'attempted_at')
    list_filter = ('passed', 'quiz')
