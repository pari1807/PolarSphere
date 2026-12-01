from django.db import models
from django.conf import settings

class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    icon_name = models.CharField(max_length=50, default='compass')

    class Meta:
        verbose_name_plural = 'Categories'

    def __str__(self):
        return self.name

class Paper(models.Model):
    READING_LEVELS = [
        ('beginner', 'Introductory / Beginner'),
        ('intermediate', 'Intermediate / Undergraduate'),
        ('expert', 'Expert / Academic Peer-Reviewed'),
    ]

    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('published', 'Published'),
        ('archived', 'Archived'),
    ]

    title = models.CharField(max_length=300)
    slug = models.SlugField(max_length=320, unique=True)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='papers')
    authors = models.CharField(max_length=300)
    institution = models.CharField(max_length=250, blank=True)
    year = models.IntegerField(default=2025)
    publication_date = models.DateField(blank=True, null=True)
    abstract = models.TextField()
    plain_summary = models.TextField(help_text="Clear, jargon-free summary for general public and students")
    reading_level = models.CharField(max_length=20, choices=READING_LEVELS, default='intermediate')
    keywords = models.CharField(max_length=300, help_text="Comma-separated keywords")
    doi = models.CharField(max_length=100, blank=True)
    citation_text = models.TextField(blank=True)
    pdf_file = models.FileField(upload_to='research_papers/', blank=True, null=True)
    cover_image = models.ImageField(upload_to='research_covers/', blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='published')
    view_count = models.PositiveIntegerField(default=0)
    download_count = models.PositiveIntegerField(default=0)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-year', '-created_at']

    def __str__(self):
        return self.title

    def get_keywords_list(self):
        return [k.strip() for k in self.keywords.split(',') if k.strip()]

class Bookmark(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bookmarks')
    paper = models.ForeignKey(Paper, on_delete=models.CASCADE, related_name='bookmarked_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'paper')

    def __str__(self):
        return f"{self.user.username} saved {self.paper.title}"


class ResearchResource(models.Model):
    """Curated external scientific publications for the Polar Research Library."""
    REGION_CHOICES = [
        ('arctic', 'Arctic'),
        ('antarctic', 'Antarctic'),
        ('both', 'Arctic & Antarctic (Bipolar)'),
    ]
    STATUS_CHOICES = [
        ('published', 'Published'),
        ('draft', 'Draft'),
        ('archived', 'Archived'),
    ]

    title = models.CharField(max_length=350)
    slug = models.SlugField(max_length=380, unique=True)
    authors = models.CharField(max_length=500, blank=True, default='')
    publisher = models.CharField(max_length=200)
    journal = models.CharField(max_length=220, blank=True, default='')
    year = models.IntegerField()
    region = models.CharField(max_length=20, choices=REGION_CHOICES, default='both')
    category = models.CharField(max_length=100, default='Polar Science')
    topics = models.JSONField(default=list, blank=True, help_text="Filter tags e.g. Sea ice, Remote sensing")
    abstract = models.TextField(blank=True, default='')
    keywords = models.CharField(max_length=400, blank=True, default='')
    doi = models.CharField(max_length=120, blank=True, default='')
    article_url = models.URLField(max_length=500)
    pdf_url = models.URLField(max_length=500, blank=True, default='')
    is_open_access = models.BooleanField(default=True)
    pdf_available = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='published')
    is_featured = models.BooleanField(default=False)
    last_verified_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-year', 'title']

    def __str__(self):
        return f"{self.title} ({self.year})"
