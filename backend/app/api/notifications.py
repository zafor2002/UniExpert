from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.models import Notification, User

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("/")
def list_notifications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Notification).filter(Notification.user_id == user.id)
    return [{"id": n.id, "title": n.title, "message": n.message, "link": n.link, "kind": n.kind,
             "is_read": bool(n.is_read), "created_at": n.created_at}
            for n in rows.order_by(Notification.created_at.desc()).limit(30).all()]


@router.post("/read")
def mark_read(notification_id: str = "", user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Marks one notification, or all of them when no id is given."""
    rows = db.query(Notification).filter(Notification.user_id == user.id)
    if notification_id:
        rows = rows.filter(Notification.id == notification_id)
    rows.update({"is_read": True})
    db.commit()
    return {"success": True}
