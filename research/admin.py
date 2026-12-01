from django.contrib import admin
from .models import Category, Paper, Bookmark, ResearchResource


@admin.register(ResearchResource)
class ResearchResourceAdmin(admin.ModelAdmin):
    list_display = ('title', 'publisher', 'year', 'region', 'is_open_access', 'pdf_available', 'status')
    list_filter = ('region', 'status', 'is_open_access', 'year')
    search_fields = ('title', 'authors', 'doi', 'keywords')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'icon_name')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Paper)
class PaperAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'year', 'reading_level', 'is_featured', 'download_count')
    list_filter = ('category', 'reading_level', 'is_featured', 'year')
    search_fields = ('title', 'authors', 'keywords', 'doi')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ('user', 'paper', 'created_at')
    search_fields = ('user__username', 'paper__title')
