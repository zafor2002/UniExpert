"""Coordinator work: allocation overview, tier verification, quota policy and disputes."""
import json
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require, STAFF, OVERSIGHT
from app.db.session import get_db
from app.models.models import User, FacultyProfile, Proposal, Dispute, Setting
from app.schemas.schemas import FacultyGovernanceUpdate, QuotaPolicyIn, DisputeIn, DisputeResolve
from app.services.activity import record_audit_event, notify, refresh_quota_status, expire_overdue

router = APIRouter(prefix="/governance", tags=["Coordinator Governance"])

DEFAULT_POLICY = {"tier1": 5, "tier2": 4, "tier3": 3}


@router.get("/allocation")
def allocation(user: User = Depends(require(*OVERSIGHT)), db: Session = Depends(get_db)):
    expire_overdue(db)
    faculty = [
        {"id": u.id, "name": u.name, "email": u.email, "department": u.department, "role": u.role,
         "title": f.title, "tier": f.tier, "tier_verified": bool(f.tier_verified), "h_index": f.h_index,
         "slots_used": f.slots_used, "slots_total": f.slots_total, "quota_status": f.quota_status}
        for f, u in db.query(FacultyProfile, User).join(User, FacultyProfile.user_id == User.id).all()
    ]
    proposals = db.query(Proposal).all()
    by_status = {}
    for p in proposals:
        by_status[p.status] = by_status.get(p.status, 0) + 1
    matched = {p.student_id for p in proposals if p.status == "accepted"}
    open_states = ("submitted", "under_review", "negotiation")
    waiting = [
        {"id": u.id, "name": u.name, "department": u.department,
         "open_requests": sum(1 for p in proposals if p.student_id == u.id and p.status in open_states)}
        for u in db.query(User).filter(User.role == "student").all() if u.id not in matched
    ]
    return {"faculty": sorted(faculty, key=lambda f: f["name"]), "proposals_by_status": by_status,
            "unmatched_students": waiting}


@router.put("/faculty/{faculty_id}")
def update_faculty(faculty_id: str, data: FacultyGovernanceUpdate, user: User = Depends(require(*STAFF)),
                   db: Session = Depends(get_db)):
    row = db.query(FacultyProfile).filter(FacultyProfile.user_id == faculty_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Faculty profile not found")
    if data.slots_total is not None:
        if data.slots_total < row.slots_used:
            raise HTTPException(status_code=400, detail=f"This advisor already supervises {row.slots_used} teams.")
        row.slots_total = data.slots_total
    if data.tier is not None:
        row.tier = data.tier
    if data.tier_verified is not None:
        row.tier_verified = data.tier_verified
    refresh_quota_status(row)
    db.commit()
    record_audit_event(db, "FACULTY_GOVERNANCE_UPDATED", user.id,
                       {"faculty_id": faculty_id, **data.model_dump(exclude_none=True)})
    notify(db, faculty_id, "Profile updated by coordinator",
           f"Tier {row.tier}, {row.slots_total} supervision slots.", "/faculty/capacity")
    return {"tier": row.tier, "tier_verified": bool(row.tier_verified), "slots_total": row.slots_total,
            "slots_used": row.slots_used, "quota_status": row.quota_status}


@router.get("/quota-policy")
def get_policy(user: User = Depends(require(*OVERSIGHT)), db: Session = Depends(get_db)):
    row = db.query(Setting).filter(Setting.key == "quota_policy").first()
    return json.loads(row.value) if row else DEFAULT_POLICY


@router.put("/quota-policy")
def set_policy(data: QuotaPolicyIn, user: User = Depends(require(*STAFF)), db: Session = Depends(get_db)):
    """Applies the per-tier limit to every advisor, never below the teams they already have."""
    policy = data.model_dump()
    row = db.query(Setting).filter(Setting.key == "quota_policy").first() or Setting(key="quota_policy")
    row.value = json.dumps(policy)
    db.add(row)
    changed = 0
    for profile in db.query(FacultyProfile).all():
        limit = max(policy.get(f"tier{profile.tier}", profile.slots_total), profile.slots_used)
        if limit != profile.slots_total:
            profile.slots_total = limit
            refresh_quota_status(profile)
            changed += 1
    db.commit()
    record_audit_event(db, "QUOTA_POLICY_UPDATED", user.id, {**policy, "advisors_changed": changed})
    return {**policy, "advisors_changed": changed}


def _dispute(db: Session, d: Dispute) -> dict:
    person = db.query(User).filter(User.id == d.raised_by_id).first()
    project = db.query(Proposal).filter(Proposal.id == d.proposal_id).first() if d.proposal_id else None
    return {"id": d.id, "raised_by": person.name if person else "Unknown", "role": person.role if person else "",
            "proposal_id": d.proposal_id, "project_title": project.title if project else None,
            "subject": d.subject, "details": d.details, "status": d.status, "resolution": d.resolution or "",
            "created_at": d.created_at, "resolved_at": d.resolved_at}


@router.get("/disputes")
def list_disputes(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(Dispute)
    if user.role not in OVERSIGHT:
        query = query.filter(Dispute.raised_by_id == user.id)
    return [_dispute(db, d) for d in query.order_by(Dispute.created_at.desc()).all()]


@router.post("/disputes")
def raise_dispute(data: DisputeIn, user: User = Depends(require("student", "faculty", "mentor")),
                  db: Session = Depends(get_db)):
    row = Dispute(raised_by_id=user.id, proposal_id=data.proposal_id, subject=data.subject, details=data.details)
    db.add(row)
    db.commit()
    for coordinator in db.query(User).filter(User.role == "coordinator").all():
        notify(db, coordinator.id, "New dispute", f"{user.name}: {data.subject}", "/coordinator/disputes", "warning")
    return _dispute(db, row)


@router.put("/disputes/{dispute_id}")
def resolve_dispute(dispute_id: str, data: DisputeResolve, user: User = Depends(require(*STAFF)),
                    db: Session = Depends(get_db)):
    row = db.query(Dispute).filter(Dispute.id == dispute_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Dispute not found")
    row.status, row.resolution, row.resolved_at = "resolved", data.resolution, datetime.utcnow()
    db.commit()
    record_audit_event(db, "DISPUTE_RESOLVED", user.id, {"dispute_id": row.id, "resolution": data.resolution})
    notify(db, row.raised_by_id, "Dispute resolved", f"{row.subject}: {data.resolution}", "", "success")
    return _dispute(db, row)
