from rest_framework import serializers
from .models import Category, Paper, Bookmark, ResearchResource


class ResearchResourceSerializer(serializers.ModelSerializer):
    region_display = serializers.CharField(source='get_region_display', read_only=True)
    keywords_list = serializers.SerializerMethodField()

    class Meta:
        model = ResearchResource
        fields = [
            'id', 'title', 'slug', 'authors', 'publisher', 'journal',
            'year', 'region', 'region_display', 'category', 'topics',
            'abstract', 'keywords', 'keywords_list', 'doi',
            'article_url', 'pdf_url', 'is_open_access', 'pdf_available',
            'status', 'is_featured', 'last_verified_at', 'created_at',
        ]

    def get_keywords_list(self, obj):
        return [k.strip() for k in (obj.keywords or '').split(',') if k.strip()]


class CategorySerializer(serializers.ModelSerializer):
    papers_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'icon_name', 'papers_count']

    def get_papers_count(self, obj):
        return obj.papers.count()


class PaperListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    keywords_list = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()

    class Meta:
        model = Paper
        fields = [
            'id', 'title', 'slug', 'category', 'category_name', 'category_slug',
            'authors', 'institution', 'year', 'publication_date', 'plain_summary',
            'reading_level', 'keywords', 'keywords_list', 'status', 'is_featured',
            'cover_image', 'pdf_file', 'view_count', 'download_count', 'is_bookmarked',
            'created_at',
        ]

    def get_keywords_list(self, obj):
        return obj.get_keywords_list()

    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Bookmark.objects.filter(user=request.user, paper=obj).exists()
        return False


class PaperDetailSerializer(PaperListSerializer):
    class Meta(PaperListSerializer.Meta):
        fields = PaperListSerializer.Meta.fields + [
            'abstract', 'doi', 'citation_text', 'created_at',
        ]
