import jwt
from django.conf import settings
from rest_framework.response import Response
from rest_framework import status

SECRET_KEY = "your-secret-key"  # نفس Django SECRET_KEY

def get_user_from_token(request):
    auth_header = request.META.get("HTTP_AUTHORIZATION")

    if not auth_header:
        return None

    try:
        token = auth_header.split(" ")[1]
        decoded = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return decoded
    except:
        return None