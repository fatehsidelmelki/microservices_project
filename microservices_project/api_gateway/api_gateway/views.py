import requests
from django.http import JsonResponse
from django.views import View
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

@method_decorator(csrf_exempt, name='dispatch')
class RegisterProxy(View):
    def post(self, request):
        url = f"{settings.AUTH_SERVICE_URL}/api/register/"
        try:
            response = requests.post(url, data=request.body, 
                                    headers={'Content-Type': 'application/json'})
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

@method_decorator(csrf_exempt, name='dispatch')
class TokenProxy(View):
    def post(self, request):
        url = f"{settings.AUTH_SERVICE_URL}/api/token/"
        try:
            response = requests.post(url, data=request.body,
                                    headers={'Content-Type': 'application/json'})
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

@method_decorator(csrf_exempt, name='dispatch')
class TokenRefreshProxy(View):
    def post(self, request):
        url = f"{settings.AUTH_SERVICE_URL}/api/token/refresh/"
        try:
            response = requests.post(url, data=request.body,
                                    headers={'Content-Type': 'application/json'})
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

@method_decorator(csrf_exempt, name='dispatch')
class MeProxy(View):
    def get(self, request):
        url = f"{settings.AUTH_SERVICE_URL}/api/me/"
        headers = {'Authorization': request.headers.get('Authorization', '')}
        try:
            response = requests.get(url, headers=headers)
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

@method_decorator(csrf_exempt, name='dispatch')
class TicketProxy(View):
    def get(self, request):
        url = f"{settings.TICKET_SERVICE_URL}/api/tickets/"
        headers = {'Authorization': request.headers.get('Authorization', '')}
        try:
            response = requests.get(url, headers=headers)
            return JsonResponse(response.json(), safe=False)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    
    def post(self, request):
        url = f"{settings.TICKET_SERVICE_URL}/api/tickets/"
        headers = {
            'Content-Type': 'application/json',
            'Authorization': request.headers.get('Authorization', '')
        }
        try:
            response = requests.post(url, data=request.body, headers=headers)
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

@method_decorator(csrf_exempt, name='dispatch')
class TicketDetailProxy(View):
    def get(self, request, id):
        url = f"{settings.TICKET_SERVICE_URL}/api/tickets/{id}/"
        headers = {'Authorization': request.headers.get('Authorization', '')}
        try:
            response = requests.get(url, headers=headers)
            return JsonResponse(response.json())
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    
    def put(self, request, id):
        url = f"{settings.TICKET_SERVICE_URL}/api/tickets/{id}/"
        headers = {
            'Content-Type': 'application/json',
            'Authorization': request.headers.get('Authorization', '')
        }
        try:
            response = requests.put(url, data=request.body, headers=headers)
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    
    def patch(self, request, id):
        url = f"{settings.TICKET_SERVICE_URL}/api/tickets/{id}/"
        headers = {
            'Content-Type': 'application/json',
            'Authorization': request.headers.get('Authorization', '')
        }
        try:
            response = requests.patch(url, data=request.body, headers=headers)
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    
    def delete(self, request, id):
        url = f"{settings.TICKET_SERVICE_URL}/api/tickets/{id}/"
        headers = {'Authorization': request.headers.get('Authorization', '')}
        try:
            response = requests.delete(url, headers=headers)
            return JsonResponse({'message': 'Deleted'}, status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)