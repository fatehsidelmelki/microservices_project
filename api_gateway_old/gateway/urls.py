from django.urls import path
from . import views

urlpatterns = [
    path('auth/<path:path>', views.auth_proxy),
    path('tickets/<path:path>', views.ticket_proxy),
]