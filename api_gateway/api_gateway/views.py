import requests
from django.http import JsonResponse
from django.views import View
from django.conf import settings
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

@method_decorator(csrf_exempt, name='dispatch')
class AuthProxy(View):
    def dispatch(self, request, path):
        url = f"{settings.AUTH_SERVICE_URL}/api/{path}/"
        headers = {'Content-Type': 'application/json'}
        if 'Authorization' in request.headers:
            headers['Authorization'] = request.headers['Authorization']
        try:
            if request.method == 'POST':
                response = requests.post(url, data=request.body, headers=headers)
            else:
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
        headers = {'Content-Type': 'application/json', 'Authorization': request.headers.get('Authorization', '')}
        try:
            response = requests.post(url, data=request.body, headers=headers)
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

@method_decorator(csrf_exempt, name='dispatch')
class TicketDetailProxy(View):
    def dispatch(self, request, id):
        url = f"{settings.TICKET_SERVICE_URL}/api/tickets/{id}/"
        headers = {'Authorization': request.headers.get('Authorization', '')}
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
            return JsonResponse(response.json(), status=response.status_code)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)