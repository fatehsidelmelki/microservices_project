import pika
import json
import threading
import time
from datetime import datetime

class NotificationConsumer:
    """
    Consumer RabbitMQ pour recevoir les notifications de manière asynchrone
    """
    
    def __init__(self):
        self.connection = None
        self.channel = None
        self.is_running = True
        self.queue_name = 'ticket_notifications'
        
    def connect(self):
        """Établir la connexion avec RabbitMQ"""
        try:
            credentials = pika.PlainCredentials('guest', 'guest')
            parameters = pika.ConnectionParameters(
                host='localhost',
                port=5672,
                credentials=credentials
            )
            self.connection = pika.BlockingConnection(parameters)
            self.channel = self.connection.channel()
            
            # Déclarer la queue (identique à celle du producer)
            self.channel.queue_declare(queue=self.queue_name, durable=True)
            
            print(f"✅ Consumer connecté à RabbitMQ - Queue: {self.queue_name}")
            return True
            
        except Exception as e:
            print(f"❌ Erreur de connexion à RabbitMQ: {e}")
            return False
    
    def process_notification(self, ch, method, properties, body):
        """
        Traiter le message reçu
        """
        try:
            # Décoder le message JSON
            data = json.loads(body)
            
            print(f"\n📧 Nouvelle notification reçue:")
            print(f"   - User ID: {data.get('user_id')}")
            print(f"   - Titre: {data.get('title')}")
            print(f"   - Message: {data.get('message')}")
            print(f"   - Type: {data.get('type', 'ticket_notification')}")
            print(f"   - Heure: {datetime.now().strftime('%H:%M:%S')}")
            
            # Ici, vous pouvez ajouter la logique métier:
            # 1. Sauvegarder dans la base de données
            # 2. Envoyer un email
            # 3. Envoyer une notification push
            # 4. WebSocket pour temps réel
            
            # Exemple: Sauvegarde dans la base de données (optionnel)
            # from .models import Notification
            # notification = Notification.objects.create(
            #     user_id=data.get('user_id'),
            #     title=data.get('title'),
            #     message=data.get('message'),
            #     is_read=False
            # )
            # print(f"   ✅ Notification sauvegardée (ID: {notification.id})")
            
            # Confirmer la réception du message
            ch.basic_ack(delivery_tag=method.delivery_tag)
            print(f"   ✅ Message acquitté")
            
        except json.JSONDecodeError as e:
            print(f"❌ Erreur de décodage JSON: {e}")
            ch.basic_nack(delivery_tag=method.delivery_tag, requeue=False)
            
        except Exception as e:
            print(f"❌ Erreur lors du traitement: {e}")
            ch.basic_nack(delivery_tag=method.delivery_tag, requeue=True)
    
    def start_consuming(self):
        """
        Démarrer l'écoute des messages
        """
        if not self.connect():
            return
        
        # Un seul message à la fois
        self.channel.basic_qos(prefetch_count=1)
        
        # Démarrer la consommation
        self.channel.basic_consume(
            queue=self.queue_name,
            on_message_callback=self.process_notification
        )
        
        print(f"🚀 Consumer démarré - En attente de messages sur la queue '{self.queue_name}'")
        print("   Appuyez sur Ctrl+C pour arrêter\n")
        
        try:
            self.channel.start_consuming()
        except KeyboardInterrupt:
            print("\n⏹️ Arrêt du consumer...")
            self.stop()
    
    def stop(self):
        """Arrêter le consumer"""
        self.is_running = False
        if self.channel and self.channel.is_open:
            self.channel.stop_consuming()
        if self.connection and self.connection.is_open:
            self.connection.close()
        print("✅ Consumer arrêté")

# Fonction pour démarrer le consumer facilement
def start_consumer():
    """Fonction utilitaire pour démarrer le consumer"""
    consumer = NotificationConsumer()
    consumer.start_consuming()

# Point d'entrée pour exécution directe
if __name__ == "__main__":
    start_consumer()