import jwt
from django.conf import settings
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Ticket
from .serializers import TicketSerializer

class IsAuthenticated:
    def authenticate(self, request):
        auth_header = request.headers.get('Authorization')
        if not auth_header: return False
        try:
            token = auth_header.split(' ')[1]
            payload = jwt.decode(token, options={"verify_signature": False})
            request.user_id = payload.get('user_id')
            request.user_type = payload.get('user_type')
            return True
        except: return False

class TicketListCreateView(APIView):
    def get(self, request):
        if not IsAuthenticated().authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        tickets = Ticket.objects.filter(user=request.user_id) if request.user_type == 'client' else Ticket.objects.all()
        return Response(TicketSerializer(tickets, many=True).data)

    def post(self, request):
        if not IsAuthenticated().authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        serializer = TicketSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user_id)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

class TicketDetailView(APIView):
    def get_ticket(self, id, user_id, user_type):
        try:
            ticket = Ticket.objects.get(id=id)
            if user_type != 'technician' and ticket.user != user_id: return None
            return ticket
        except Ticket.DoesNotExist: return None

    def put(self, request, id):
        if not IsAuthenticated().authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        ticket = self.get_ticket(id, request.user_id, request.user_type)
        if not ticket: return Response({'error': 'Not found'}, status=404)
        serializer = TicketSerializer(ticket, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def patch(self, request, id):
        if not IsAuthenticated().authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        ticket = self.get_ticket(id, request.user_id, request.user_type)
        if not ticket: return Response({'error': 'Not found'}, status=404)
        serializer = TicketSerializer(ticket, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, id):
        if not IsAuthenticated().authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        ticket = self.get_ticket(id, request.user_id, request.user_type)
        if not ticket: return Response({'error': 'Not found'}, status=404)
        if request.user_type != 'client':
            return Response({'error': 'Only clients can delete tickets'}, status=403)
        ticket.delete()
        return Response({'message': 'Deleted'}, status=200)