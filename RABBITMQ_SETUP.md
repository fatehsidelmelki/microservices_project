# RabbitMQ - Communication Asynchrone

## Architecture proposée

Client → Ticket Service → RabbitMQ → Notification Service → Email/Notification

## Installation de RabbitMQ (Ubuntu/Debian)

```bash
sudo apt-get update
sudo apt-get install -y rabbitmq-server
sudo systemctl enable rabbitmq-server
sudo systemctl start rabbitmq-server
sudo rabbitmq-plugins enable rabbitmq_management