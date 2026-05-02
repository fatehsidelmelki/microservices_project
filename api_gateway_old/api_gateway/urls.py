from django.urls import path
from . import views

urlpatterns = [
    # Auth routes
    path('api/auth/register/', views.AuthProxy.as_view(), {'service': 'auth', 'path': 'register'}, name='register'),
    path('api/auth/token/', views.AuthProxy.as_view(), {'service': 'auth', 'path': 'token'}, name='token'),
    path('api/auth/token/refresh/', views.AuthProxy.as_view(), {'service': 'auth', 'path': 'token/refresh'}, name='token_refresh'),
    path('api/auth/me/', views.AuthProxy.as_view(), {'service': 'auth', 'path': 'me'}, name='me'),
    
    # Ticket routes
    path('api/tickets/', views.TicketProxy.as_view(), name='tickets'),
    path('api/tickets/<int:id>/', views.TicketDetailProxy.as_view(), name='ticket-detail'),
    
    # Notification routes
    path('api/notifications/', views.NotificationProxy.as_view(), name='notifications'),
]