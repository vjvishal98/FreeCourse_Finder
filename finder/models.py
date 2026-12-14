from urllib.parse import urlparse, quote
from django.conf import settings
from django.db import models

class Platform(models.Model):
    name = models.CharField(max_length=150, unique=True)
    url = models.URLField(max_length=500)
    domain = models.CharField(max_length=250)
    mark = models.CharField(max_length=12)
    @property
    def icon_url(self):
        host = urlparse(self.url).hostname or ''
        return 'https://www.google.com/s2/favicons?domain=' + quote(host) + '&sz=128'
    def __str__(self): return self.name

class Course(models.Model):
    ACCESS = [('free','Free learning'), ('cert','Free certificate'), ('audit','Open materials')]
    LEVELS = [(x,x) for x in ['Beginner','Intermediate','Advanced','All levels']]
    provider = models.ForeignKey(Platform, on_delete=models.CASCADE, related_name='courses')
    title = models.CharField(max_length=250)
    category = models.CharField(max_length=100, db_index=True)
    level = models.CharField(max_length=25, choices=LEVELS)
    access = models.CharField(max_length=10, choices=ACCESS)
    url = models.URLField(max_length=500)
    description = models.TextField()
    class Meta:
        ordering = ['pk']
    def __str__(self): return self.title

class LearningItem(models.Model):
    STATUSES = [('saved','Saved for later'), ('learning','In progress'), ('completed','Completed')]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='learning_items')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='learning_items')
    status = models.CharField(max_length=12, choices=STATUSES, default='saved')
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=['user','course'], name='unique_user_course')]
        ordering = ['-updated_at']
