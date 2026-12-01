from django.db import models
from django.conf import settings

class Topic(models.Model):
    LEVELS = [
        ('beginner', 'Beginner / General Public'),
        ('intermediate', 'Intermediate / High School & Undergrad'),
        ('advanced', 'Advanced / Graduate & Researcher'),
    ]
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    level = models.CharField(max_length=20, choices=LEVELS, default='beginner')
    overview = models.TextField()
    content = models.TextField()
    image = models.ImageField(upload_to='learning/topics/', blank=True, null=True)
    estimated_read_time_min = models.PositiveIntegerField(default=5)
    order = models.PositiveIntegerField(default=1)
    is_published = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)

    class Meta:
        ordering = ['order', 'title']

    def __str__(self):
        return f"{self.title} ({self.get_level_display()})"

class Quiz(models.Model):
    topic = models.OneToOneField(Topic, on_delete=models.CASCADE, related_name='quiz')
    title = models.CharField(max_length=200)
    passing_score_percent = models.PositiveIntegerField(default=70)

    class Meta:
        verbose_name_plural = 'Quizzes'

    def __str__(self):
        return f"Quiz: {self.title}"

class QuizQuestion(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    question_text = models.CharField(max_length=350)
    option_a = models.CharField(max_length=200)
    option_b = models.CharField(max_length=200)
    option_c = models.CharField(max_length=200)
    option_d = models.CharField(max_length=200)
    correct_option = models.CharField(max_length=1, choices=[('A','A'), ('B','B'), ('C','C'), ('D','D')])
    explanation = models.TextField(help_text="Explanation shown after user attempts the question")

    def __str__(self):
        return f"{self.quiz.title} - {self.question_text[:50]}"

class Attempt(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='quiz_attempts')
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE)
    score_percent = models.FloatField()
    passed = models.BooleanField(default=False)
    attempted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} scored {self.score_percent:.1f}% on {self.quiz.title}"
