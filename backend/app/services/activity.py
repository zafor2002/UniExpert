"""Small helpers used by several routers: audit blocks, notifications and quota status."""
import json
from datetime import datetime

from sqlalchemy.orm import Session

from app.models.models import AuditBlock, Notification, Proposal, FacultyProfile
from app.services.merkle_tree import MerkleAuditService


def record_audit_event(db: Session, event_type: str, actor_id: str, payload_dict: dict):
    """Appends a SHA-256 chained block to the audit trail."""
    last = db.query(AuditBlock).order_by(AuditBlock.block_index.desc()).first()
    index = last.block_index + 1 if last else 0
    prev_hash = last.block_hash if last else "0" * 64
    now = datetime.utcnow()
    payload = json.dumps(payload_dict)
    block = AuditBlock(
        block_index=index, prev_hash=prev_hash, event_type=event_type, actor_id=actor_id,
        payload=payload, timestamp=now,
        block_hash=MerkleAuditService.calculate_hash(
            index=index, prev_hash=prev_hash, event_type=event_type, actor_id=actor_id,
            payload=payload, timestamp=now.isoformat()),
    )
    db.add(block)
    db.commit()
    db.refresh(block)
    return block


def notify(db: Session, user_id, title: str, message: str, link: str = "", kind: str = "info"):
    if user_id:
        db.add(Notification(user_id=user_id, title=title, message=message, link=link, kind=kind))
        db.commit()


def refresh_quota_status(profile: FacultyProfile):
    """Keeps quota_status in step with the slot numbers. 'blackout' is the advisor's own switch."""
    if profile.quota_status == "blackout":
        return
    free = profile.slots_total - profile.slots_used
    profile.quota_status = "full" if free <= 0 else "nearing" if free == 1 else "available"


def expire_overdue(db: Session):
    """A request not answered within its 7-day window becomes 'expired'."""
    overdue = db.query(Proposal).filter(
        Proposal.status.in_(["submitted", "under_review"]),
        Proposal.sla_deadline.isnot(None), Proposal.sla_deadline < datetime.utcnow()).all()
    for p in overdue:
        p.status = "expired"
        db.commit()
        record_audit_event(db, "PROPOSAL_EXPIRED", "system", {"proposal_id": p.id})
        notify(db, p.student_id, "Request expired", f"'{p.title}' got no answer within 7 days.",
               "/student/proposals", "warning")
