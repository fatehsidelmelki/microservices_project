# api_gateway/api_gateway/views.py
import requests
import json
from django.http import JsonResponse
from django.views import View
from django.conf import settings
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

@method_decorator(csrf_exempt, name='dispatch')
class AuthProxy(View):
    def dispatch(self, request, service, path):
        # Forward request to auth service
        url = f"{settings.AUTH_SERVICE_URL}/api/{path}/"
        
        # Forward headers
        headers = {}
        if 'Authorization' in request.headers:
            headers['Authorization'] = request.headers['Authorization']
        
        try:
            if request.method == 'POST':
                response = requests.post(url, data=request.body, headers=headers)
            elif request.method == 'GET':
                response = requests.get(url, headers=headers)
            else:
                return JsonResponse({'error': 'Method not allowed'}, status=405)
            
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

@method_decorator(csrf_exempt, name='dispatch')
class TicketProxy(View):
    def dispatch(self, request):
        return self._forward(request)
    
    def _forward(self, request):
        url = f"{settings.TICKET_SERVICE_URL}/api/tickets/"
        
        headers = {}
        if 'Authorization' in request.headers:
            headers['Authorization'] = request.headers['Authorization']
        
        try:
            if request.method == 'GET':
                response = requests.get(url, headers=headers)
            elif request.method == 'POST':
                response = requests.post(url, data=request.body, headers=headers)
            else:
                return JsonResponse({'error': 'Method not allowed'}, status=405)
            
            return JsonResponse(response.json(), status=response.status_code, safe=False)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

@method_decorator(csrf_exempt, name='dispatch')
class TicketDetailProxy(View):
    def dispatch(self, request, id):
        url = f"{settings.TICKET_SERVICE_URL}/api/tickets/{id}/"
        
        headers = {}
        if 'Authorization' in request.headers:
            headers['Authorization'] = request.headers['Authorization']
        
        try:
            if request.method == 'GET':
                response = requests.get(url, headers=headers)
            elif request.method == 'PUT':
                response = requests.put(url, data=request.body, headers=headers)
            elif request.method == 'PATCH':
                response = requests.patch(url, data=request.body, headers=headers)
            elif request.method == 'DELETE':
                response = requests.delete(url, headers=headers)
            else:
                return JsonResponse({'error': 'Method not allowed'}, status=405)
            
            return JsonResponse(response.json(), status=response.status_code, safe=False)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

@method_decorator(csrf_exempt, name='dispatch')
class NotificationProxy(View):
    def dispatch(self, request):
        url = f"{settings.NOTIFICATION_SERVICE_URL}/api/notifications/"
        
        headers = {}
        if 'Authorization' in request.headers:
            headers['Authorization'] = request.headers['Authorization']
        
        try:
            if request.method == 'POST':
                response = requests.post(url, data=request.body, headers=headers)
            elif request.method == 'GET':
                response = requests.get(url, headers=headers)
            else:
                return JsonResponse({'error': 'Method not allowed'}, status=405)
            
            return JsonResponse(response.json(), status=response.status_code, safe=False)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)