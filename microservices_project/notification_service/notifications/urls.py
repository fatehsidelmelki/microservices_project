from django.urls import path
from . import views

urlpatterns = [
    path('notifications/', views.NotificationListCreateView.as_view(), name='notifications'),
    path('notifications/<int:id>/read/', views.NotificationDetailView.as_view(), name='notification-read'),
]