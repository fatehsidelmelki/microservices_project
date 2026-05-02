import pika
import json

def send_notification(user_id, title, message):
    """
    Envoie une notification via RabbitMQ
    """
    try:
        connection = pika.BlockingConnection(
            pika.ConnectionParameters(host='localhost')
        )
        channel = connection.channel()
        
        # Déclarer la queue
        channel.queue_declare(queue='ticket_notifications', durable=True)
        
        # Préparer le message
        notification_data = {
            'user_id': user_id,
            'title': title,
            'message': message,
            'type': 'ticket_notification'
        }
        
        # Envoyer le message
        channel.basic_publish(
            exchange='',
            routing_key='ticket_notifications',
            body=json.dumps(notification_data),
            properties=pika.BasicProperties(
                delivery_mode=2,
            )
        )
        
        print(f"✅ Notification envoyée: {title}")
        connection.close()
        return True
        
    except Exception as e:
        print(f"❌ Erreur RabbitMQ: {e}")
        return False