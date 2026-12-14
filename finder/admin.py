from django.contrib import admin
from .models import Platform, Course, LearningItem
@admin.register(Platform)
class PlatformAdmin(admin.ModelAdmin):
    list_display = ('name','domain','url')
    search_fields = ('name','domain')
@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ('title','provider','category','level','access')
    list_filter = ('provider','category','level','access')
    search_fields = ('title','description','provider__name')
@admin.register(LearningItem)
class LearningItemAdmin(admin.ModelAdmin):
    list_display = ('user','course','status','updated_at')
    list_filter = ('status',)
    search_fields = ('user__username','course__title')
admin.site.site_header = 'FreeCourse Finder Administration'
