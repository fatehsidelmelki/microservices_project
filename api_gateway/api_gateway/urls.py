from django.urls import path
from . import views

urlpatterns = [
    # Auth routes
    path('api/register/', views.RegisterProxy.as_view(), name='register'),
    path('api/token/', views.TokenProxy.as_view(), name='token'),
    path('api/token/refresh/', views.TokenRefreshProxy.as_view(), name='token_refresh'),
    path('api/me/', views.MeProxy.as_view(), name='me'),
    
    # Ticket routes
    path('api/tickets/', views.TicketProxy.as_view(), name='tickets'),
    path('api/tickets/<int:id>/', views.TicketDetailProxy.as_view(), name='ticket-detail'),
]