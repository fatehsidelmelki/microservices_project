from django.urls import path
from . import views

urlpatterns = [
    path('tickets/', views.TicketListCreateView.as_view()),
    path('tickets/<int:id>/', views.TicketDetailView.as_view()),
]