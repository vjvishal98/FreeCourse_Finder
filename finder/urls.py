from django.urls import path
from . import views
urlpatterns = [path('', views.home, name='home'), path('accounts/signup/', views.signup, name='signup'), path('dashboard/', views.dashboard, name='dashboard'), path('api/courses/', views.search_api, name='course_api'), path('api/learning/<int:course_id>/', views.update_learning, name='update_learning')]
