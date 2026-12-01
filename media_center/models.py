from django.db import models

class Photo(models.Model):
    CATEGORIES = [
        ('expeditions', 'Expeditions & Fieldwork'),
        ('wildlife', 'Polar Wildlife & Ecology'),
        ('stations', 'Research Stations & Vessels'),
        ('missions', 'Satellite & Climate Missions'),
    ]
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=30, choices=CATEGORIES)
    image = models.ImageField(upload_to='media_center/photos/')
    caption = models.TextField(blank=True)
    photographer = models.CharField(max_length=150, blank=True)
    location = models.CharField(max_length=150, blank=True)
    date_taken = models.DateField(blank=True, null=True)
    is_published = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)

    def __str__(self):
        return self.title

class Video(models.Model):
    CATEGORIES = [
        ('interviews', 'Scientist Interviews'),
        ('webinars', 'Past Webinars & Lectures'),
        ('documentaries', 'Expedition Documentaries'),
    ]
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=30, choices=CATEGORIES)
    video_url = models.URLField(help_text="Direct link or YouTube/Vimeo embed URL")
    thumbnail = models.ImageField(upload_to='media_center/videos/', blank=True, null=True)
    duration_minutes = models.PositiveIntegerField(default=10)
    description = models.TextField()
    is_published = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)

    def __str__(self):
        return self.title

class Story(models.Model):
    title = models.CharField(max_length=250)
    slug = models.SlugField(unique=True)
    expedition_name = models.CharField(max_length=200)
    author = models.CharField(max_length=150)
    author_role = models.CharField(max_length=150, blank=True)
    hero_image = models.ImageField(upload_to='media_center/stories/')
    lead_paragraph = models.TextField()
    published_date = models.DateField(auto_now_add=True)
    is_timeline = models.BooleanField(default=True, help_text="Multi-day journal entries timeline")
    is_published = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)

    class Meta:
        verbose_name_plural = 'Stories'

    def __str__(self):
        return self.title

class StoryDay(models.Model):
    story = models.ForeignKey(Story, on_delete=models.CASCADE, related_name='days')
    day_number = models.PositiveIntegerField(help_text="e.g. Day 1, Day 2...")
    title = models.CharField(max_length=200)
    date = models.DateField()
    content = models.TextField()
    image = models.ImageField(upload_to='media_center/stories/days/', blank=True, null=True)

    class Meta:
        ordering = ['day_number']

    def __str__(self):
        return f"{self.story.title} - Day {self.day_number}: {self.title}"
