import requests

AUTH_SERVICE_URL = "http://127.0.0.1:8001/api/auth/login/"

def verify_token(token):
    # طريقة بسيطة: نفك التوكن عبر auth_service أو decode (لاحقًا نطورها)
    if not token:
        return None

    # هنا سنعمل decode بسيط لاحقاً
    return True
from django.http import JsonResponse

def jwt_required(view_func):
    def wrapper(request, *args, **kwargs):
        auth_header = request.META.get("HTTP_AUTHORIZATION")

        if not auth_header:
            return JsonResponse({"error": "No token provided"}, status=401)

        try:
            token = auth_header.split(" ")[1]
        except:
            return JsonResponse({"error": "Invalid token format"}, status=401)

        # (مرحلة بسيطة الآن)
        if not token:
            return JsonResponse({"error": "Invalid token"}, status=401)

        return view_func(request, *args, **kwargs)

    return wrapper