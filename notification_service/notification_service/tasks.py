from celery import shared_task
from .models import Notification
from datetime import datetime
from django.utils import timezone
from django.core.exceptions import ObjectDoesNotExist
from django.contrib.auth import get_user_model

User = get_user_model()

@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_notification(self, user_id, title, message):
    """
    إرسال إشعار غير متزامن مع إعادة المحاولة التلقائية
    """
    try:
        # Vérifier si l'utilisateur existe
        if not User.objects.filter(id=user_id).exists():
            error_msg = f"User {user_id} does not exist"
            print(f"❌ [ASYNC] Error: {error_msg}")
            return {"status": "error", "message": error_msg}
        
        # Utiliser timezone.now() au lieu de datetime.now() pour Django
        notification = Notification.objects.create(
            user_id=user_id,
            title=title,
            message=message,
            is_read=False,
            created_at=timezone.now()  # Changé: datetime.now() -> timezone.now()
        )
        
        print(f"✅ [ASYNC] Notification {notification.id} sent to user {user_id}")
        return {
            "status": "success", 
            "notification_id": notification.id,
            "message": f"Notification {notification.id} created"
        }
        
    except Exception as e:
        print(f"❌ [ASYNC] Error for user {user_id}: {str(e)}")
        
        # Réessayer automatiquement en cas d'erreur (3 fois max)
        try:
            self.retry(exc=e)
        except self.MaxRetriesExceededError:
            return {
                "status": "error", 
                "message": f"Failed after {self.max_retries} retries: {str(e)}"
            }
        
        return {"status": "error", "message": str(e)}


@shared_task
def send_bulk_notifications(user_ids, title, message):
    """
    إرسال إشعارات لعدة مستخدمين بشكل مجمع
    """
    if not user_ids:
        print("⚠️ [BULK] No user IDs provided")
        return {"status": "error", "message": "No user IDs provided"}
    
    print(f"📨 [BULK] Sending notifications to {len(user_ids)} users")
    
    results = {
        "total": len(user_ids),
        "success": 0,
        "failed": 0,
        "details": []
    }
    
    # Utiliser group() pour l'exécution parallèle si nécessaire
    from celery import group
    
    # Créer un groupe de tâches pour une exécution parallèle
    job = group(send_notification.s(user_id, title, message) for user_id in user_ids)
    result_group = job.apply_async()
    
    # Attendre les résultats
    task_results = result_group.get()
    
    # Traiter les résultats
    for user_id, task_result in zip(user_ids, task_results):
        if task_result and task_result.get("status") == "success":
            results["success"] += 1
        else:
            results["failed"] += 1
        
        results["details"].append({
            "user_id": user_id,
            "result": task_result
        })
    
    print(f"✅ [BULK] Complete: {results['success']}/{results['total']} successful")
    
    return results


@shared_task
def cleanup_old_notifications(days=30):
    """
    Supprimer les notifications plus vieilles que 'days' jours
    (Tâche périodique recommandée)
    """
    from datetime import timedelta
    
    cutoff_date = timezone.now() - timedelta(days=days)
    deleted_count = Notification.objects.filter(
        created_at__lt=cutoff_date,
        is_read=True  # Ne supprimer que les notifications lues
    ).delete()[0]
    
    print(f"🧹 [CLEANUP] Deleted {deleted_count} old notifications")
    return {"deleted_count": deleted_count, "cutoff_date": str(cutoff_date)}


@shared_task
def mark_notifications_as_read(user_id):
    """
    Marquer toutes les notifications d'un utilisateur comme lues
    """
    updated_count = Notification.objects.filter(
        user_id=user_id,
        is_read=False
    ).update(is_read=True)
    
    print(f"📖 [MARK_READ] Marked {updated_count} notifications as read for user {user_id}")
    return {"user_id": user_id, "marked_count": updated_count}