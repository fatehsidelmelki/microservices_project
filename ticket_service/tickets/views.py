import jwt
from django.conf import settings
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Ticket
from .serializers import TicketSerializer

class IsAuthenticated:
    def authenticate(self, request):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return False
        try:
            token = auth_header.split(' ')[1]
            payload = jwt.decode(token, options={"verify_signature": False})
            request.user_id = payload.get('user_id')
            request.user_type = payload.get('user_type')
            return True
        except:
            return False

class TicketListCreateView(APIView):
    def get(self, request):
        auth = IsAuthenticated()
        if not auth.authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        
        if request.user_type == 'technician':
            tickets = Ticket.objects.all()
        else:
            tickets = Ticket.objects.filter(user_id=request.user_id)
        
        serializer = TicketSerializer(tickets, many=True)
        return Response(serializer.data)
    
    def post(self, request):
        auth = IsAuthenticated()
        if not auth.authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        
        serializer = TicketSerializer(data=request.data)
        if serializer.is_valid():
            ticket = serializer.save(user_id=request.user_id)
            
            # إرسال إشعار غير متزامن (Celery)
            try:
                from notification_service.notifications.tasks import send_notification
                send_notification.delay(
                    user_id=request.user_id,
                    title=f"New Ticket: {ticket.title}",
                    message=f"Ticket #{ticket.id} has been created with priority {ticket.priority}"
                )
            except Exception as e:
                print(f"Notification error: {e}")
            
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

class TicketDetailView(APIView):
    def get_ticket(self, id, user_id, user_type):
        try:
            ticket = Ticket.objects.get(id=id)
            if user_type != 'technician' and ticket.user_id != user_id:
                return None
            return ticket
        except Ticket.DoesNotExist:
            return None
    
    def get(self, request, id):
        auth = IsAuthenticated()
        if not auth.authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        
        ticket = self.get_ticket(id, request.user_id, request.user_type)
        if not ticket:
            return Response({'error': 'Not found'}, status=404)
        
        serializer = TicketSerializer(ticket)
        return Response(serializer.data)
    
    def put(self, request, id):
        auth = IsAuthenticated()
        if not auth.authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        
        ticket = self.get_ticket(id, request.user_id, request.user_type)
        if not ticket:
            return Response({'error': 'Not found'}, status=404)
        
        serializer = TicketSerializer(ticket, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
    
    def patch(self, request, id):
        auth = IsAuthenticated()
        if not auth.authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        
        ticket = self.get_ticket(id, request.user_id, request.user_type)
        if not ticket:
            return Response({'error': 'Not found'}, status=404)
        
        old_status = ticket.status
        serializer = TicketSerializer(ticket, data=request.data, partial=True)
        if serializer.is_valid():
            ticket = serializer.save()
            
            # إرسال إشعار عند تغيير الحالة
            if old_status != ticket.status:
               # try:
                 #   from notification_service.notifications.tasks import send_notification
                  #  send_notification.delay(
                  #      user_id=ticket.user_id,
                   #     title=f"Ticket #{ticket.id} Status Updated",
                  #      message=f"Status changed from {old_status} to {ticket.status}"
                    )
               # except Exception as e:
              #      print(f"Notification error: {e}")
            
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
    
    def delete(self, request, id):
        auth = IsAuthenticated()
        if not auth.authenticate(request):
            return Response({'error': 'Unauthorized'}, status=401)
        
        ticket = self.get_ticket(id, request.user_id, request.user_type)
        if not ticket:
            return Response({'error': 'Not found'}, status=404)
        
        if request.user_type != 'client':
            return Response({'error': 'Only clients can delete tickets'}, status=403)
        
        ticket.delete()
        return Response({'message': 'Deleted successfully'}, status=200)