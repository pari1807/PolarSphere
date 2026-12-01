from django.contrib import admin
from .models import Photo, Video, Story, StoryDay


@admin.register(Photo)
class PhotoAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'photographer', 'location', 'date_taken')
    list_filter = ('category',)
    search_fields = ('title', 'photographer', 'location')


@admin.register(Video)
class VideoAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'duration_minutes')
    list_filter = ('category',)
    search_fields = ('title', 'description')


class StoryDayInline(admin.TabularInline):
    model = StoryDay
    extra = 1


@admin.register(Story)
class StoryAdmin(admin.ModelAdmin):
    list_display = ('title', 'expedition_name', 'author', 'published_date', 'is_timeline')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [StoryDayInline]
