from django.db import models

class Subscriber(models.Model):
    email = models.EmailField(unique=True)
    subscribed_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.email

class NewsItem(models.Model):
    title = models.CharField(max_length=250)
    slug = models.SlugField(unique=True)
    summary = models.TextField()
    content = models.TextField(blank=True)
    published_date = models.DateField(auto_now_add=True)
    category = models.CharField(max_length=100, default='General News')
    source = models.CharField(max_length=150, blank=True)
    url = models.URLField(blank=True)
    image = models.ImageField(upload_to='news/', blank=True, null=True)
    is_published = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    is_announcement = models.BooleanField(default=False)

    class Meta:
        ordering = ['-published_date']

    def __str__(self):
        return self.title

class Testimonial(models.Model):
    author = models.CharField(max_length=120)
    role = models.CharField(max_length=150)
    institution = models.CharField(max_length=200)
    quote = models.TextField()
    avatar = models.ImageField(upload_to='testimonials/', blank=True, null=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return f"{self.author} - {self.institution}"
