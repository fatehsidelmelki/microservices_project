import requests
from django.http import JsonResponse
from django.views import View
from django.conf import settings

class AuthProxy(View):
    def post(self, request, path):
        url = f"{settings.AUTH_SERVICE_URL}/api/{path}/"
        try:
            response = requests.post(url, data=request.body, 
                                    headers={'Content-Type': 'application/json'})
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

class TicketProxy(View):
    def get(self, request):
        try:
            response = requests.get(f"{settings.TICKET_SERVICE_URL}/api/tickets/")
            return JsonResponse(response.json(), safe=False)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    
    def post(self, request):
        try:
            response = requests.post(f"{settings.TICKET_SERVICE_URL}/api/tickets/", 
                                    data=request.body,
                                    headers={'Content-Type': 'application/json'})
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)