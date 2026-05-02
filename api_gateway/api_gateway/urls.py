from django.urls import path
from . import views

urlpatterns = [
    path('api/register/', views.AuthProxy.as_view(), {'path': 'register'}),
    path('api/token/', views.AuthProxy.as_view(), {'path': 'token'}),
    path('api/token/refresh/', views.AuthProxy.as_view(), {'path': 'token/refresh'}),
    path('api/me/', views.AuthProxy.as_view(), {'path': 'me'}),
    path('api/tickets/', views.TicketProxy.as_view()),
    path('api/tickets/<int:id>/', views.TicketDetailProxy.as_view()),
]