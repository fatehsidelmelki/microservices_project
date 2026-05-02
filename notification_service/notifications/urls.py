from django.urls import path
from . import views

urlpatterns = [
    path('', views.NotificationListCreateView.as_view()),
    path('<int:pk>/', views.NotificationDetailView.as_view()),
]