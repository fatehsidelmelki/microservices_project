# tasks.py
from celery import shared_task
from .models import Notification
from datetime import datetime

@shared_task
def send_notification(user_id, title, message):
    """إرسال إشعار غير متزامن"""
    try:
        notification = Notification.objects.create(
            user_id=user_id,
            title=title,
            message=message,
            is_read=False,
            created_at=datetime.now()
        )
        print(f"✅ [ASYNC] Notification {notification.id} sent to user {user_id}")
        return f"Notification {notification.id} created"
    except Exception as e:
        print(f"❌ [ASYNC] Error: {e}")
        return str(e)


@shared_task
def send_bulk_notifications(user_ids, title, message):
    """إرسال إشعارات لعدة مستخدمين"""
    results = []
    for user_id in user_ids:
        result = send_notification(user_id, title, message)
        results.append(result)
    return results