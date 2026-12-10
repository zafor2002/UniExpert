import json
from datetime import datetime, timedelta
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require, STAFF, OVERSIGHT, ADVISORS
from app.db.session import get_db
from app.models.models import (
    Proposal, Milestone, User, FacultyProfile, ContributionEndorsement, Evaluation, WorkspaceLink,
)
from app.schemas.schemas import (
    ProposalCreate, ProposalResponse, ProposalRevision, MilestoneIn, MilestoneUpdate, LinkIn, EvaluationIn,
    ContributionEndorsementCreate, ContributionEndorsementResponse,
)
from app.services.activity import record_audit_event, notify, refresh_quota_status, expire_overdue

router = APIRouter(prefix="/proposals", tags=["Proposals & FSM"])

STATUSES = ["draft", "submitted", "under_review", "negotiation", "accepted", "declined", "expired"]
# What each side may move a request to, depending on where it is now
ADVISOR_MOVES = {
    "submitted": {"under_review", "negotiation", "accepted", "declined"},
    "under_review": {"negotiation", "accepted", "declined"},
    "negotiation": {"under_review", "accepted", "declined"},
    "accepted": {"declined"},
}
STUDENT_MOVES = {
    "submitted": {"draft"}, "under_review": {"draft"},
    "negotiation": {"submitted", "draft"}, "draft": {"submitted"}, "expired": {"submitted"},
}


def _name(db: Session, user_id: Optional[str]) -> Optional[str]:
    user = db.query(User).filter(User.id == user_id).first() if user_id else None
    return user.name if user else None


def _milestone(m: Milestone) -> dict:
    return {"id": m.id, "title": m.title, "description": m.description or "", "due_date": m.due_date,
            "is_completed": bool(m.is_completed)}


def _view(db: Session, p: Proposal) -> dict:
    return {
        "id": p.id, "title": p.title, "problem_statement": p.problem_statement,
        "methodology": p.methodology or "", "status": p.status,
        "student_id": p.student_id, "student_name": _name(db, p.student_id),
        "primary_advisor_id": p.primary_advisor_id, "advisor_name": _name(db, p.primary_advisor_id),
        "co_advisor_id": p.co_advisor_id, "co_advisor_name": _name(db, p.co_advisor_id),
        "team_members": [m.strip() for m in (p.team_members or "").split(",") if m.strip()],
        "advisor_note": p.advisor_note or "", "match_score": p.match_score,
        "sla_deadline": p.sla_deadline, "created_at": p.created_at,
        "milestones": [_milestone(m) for m in sorted(p.milestones, key=lambda m: m.due_date)],
    }


def _get(db: Session, proposal_id: str, user: User, write: bool = False) -> Proposal:
    """Members and coordinators may change a project; auditors may only read."""
    p = db.query(Proposal).filter(Proposal.id == proposal_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Proposal not found")
    member = user.id in (p.student_id, p.primary_advisor_id, p.co_advisor_id)
    if not (member or user.role in (STAFF if write else OVERSIGHT)):
        raise HTTPException(status_code=403, detail="You are not part of this project.")
    return p


@router.get("/", response_model=List[ProposalResponse])
def list_proposals(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Students see their own requests, advisors the ones sent to them, oversight roles all of them."""
    expire_overdue(db)
    query = db.query(Proposal)
    if user.role == "student":
        query = query.filter(Proposal.student_id == user.id)
    elif user.role in ADVISORS:
        query = query.filter(or_(Proposal.primary_advisor_id == user.id, Proposal.co_advisor_id == user.id))
    return [_view(db, p) for p in query.order_by(Proposal.created_at.desc()).all()]


@router.get("/{proposal_id}", response_model=ProposalResponse)
def get_proposal(proposal_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _view(db, _get(db, proposal_id, user))


@router.post("/", response_model=ProposalResponse)
def submit_proposal(p_in: ProposalCreate, user: User = Depends(require("student")), db: Session = Depends(get_db)):
    advisor = db.query(FacultyProfile).filter(FacultyProfile.user_id == p_in.primary_advisor_id).first()
    if not advisor:
        raise HTTPException(status_code=404, detail="Selected advisor was not found.")
    if advisor.quota_status == "blackout":
        raise HTTPException(status_code=400, detail="This advisor is not accepting requests at the moment.")
    if advisor.slots_used >= advisor.slots_total:
        raise HTTPException(
            status_code=400, detail="Selected Faculty Advisor has reached their anti-burnout supervisory quota limit.")
    if p_in.co_advisor_id == p_in.primary_advisor_id:
        raise HTTPException(status_code=400, detail="Primary advisor and co-advisor must be different people.")

    sla = datetime.utcnow() + timedelta(days=7)
    p = Proposal(
        title=p_in.title, problem_statement=p_in.problem_statement, methodology=p_in.methodology,
        status="submitted", student_id=user.id, primary_advisor_id=p_in.primary_advisor_id,
        co_advisor_id=p_in.co_advisor_id, team_members=", ".join(p_in.team_members or []),
        match_score=p_in.match_score, sla_deadline=sla,
    )
    db.add(p)
    db.commit()
    for m in p_in.milestones or []:
        db.add(Milestone(proposal_id=p.id, title=m.title, description=m.description, due_date=m.due_date))
    db.commit()
    db.refresh(p)

    record_audit_event(db, "PROPOSAL_SUBMITTED", user.id, {
        "proposal_id": p.id, "title": p.title, "primary_advisor_id": p.primary_advisor_id,
        "sla_deadline": sla.isoformat()})
    notify(db, p.primary_advisor_id, "New advisory request", f"{user.name} sent '{p.title}'.",
           "/faculty/proposals")
    return _view(db, p)


@router.put("/{proposal_id}/status")
def update_status(proposal_id: str, new_status: str, note: str = "",
                  user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if new_status not in STATUSES:
        raise HTTPException(status_code=400, detail="Invalid FSM lifecycle state.")
    p = _get(db, proposal_id, user, write=True)
    previous = p.status

    if user.role not in STAFF:
        moves = (ADVISOR_MOVES if user.id == p.primary_advisor_id
                 else STUDENT_MOVES if user.id == p.student_id else {})
        if new_status != previous and new_status not in moves.get(previous, set()):
            raise HTTPException(status_code=403,
                                detail=f"You cannot move this request from '{previous}' to '{new_status}'.")

    advisor = db.query(FacultyProfile).filter(FacultyProfile.user_id == p.primary_advisor_id).first()
    if advisor and new_status == "accepted" and previous != "accepted":
        if advisor.slots_used >= advisor.slots_total:
            raise HTTPException(status_code=400, detail="Advisor quota is full. This proposal cannot be accepted.")
        advisor.slots_used += 1
        refresh_quota_status(advisor)
    elif advisor and previous == "accepted" and new_status != "accepted" and advisor.slots_used > 0:
        advisor.slots_used -= 1
        refresh_quota_status(advisor)

    p.status = new_status
    if note:
        p.advisor_note = note
    if new_status == "submitted":
        p.sla_deadline = datetime.utcnow() + timedelta(days=7)
    db.commit()

    record_audit_event(db, f"PROPOSAL_{new_status.upper()}", user.id, {
        "proposal_id": p.id, "previous_status": previous, "new_status": new_status,
        "advisor_slots_used": advisor.slots_used if advisor else None,
        "advisor_quota_status": advisor.quota_status if advisor else None})

    label = new_status.replace("_", " ")
    for other, link in ((p.student_id, "/student/proposals"), (p.primary_advisor_id, "/faculty/proposals")):
        if other != user.id:
            notify(db, other, f"Request {label}", f"'{p.title}' is now {label}." + (f" Note: {note}" if note else ""),
                   link, "success" if new_status == "accepted" else "info")
    return {
        "message": f"Proposal status updated to '{new_status}' successfully.",
        "proposal_id": p.id, "new_status": new_status,
        "slots_used": advisor.slots_used if advisor else None,
        "slots_total": advisor.slots_total if advisor else None,
        "quota_status": advisor.quota_status if advisor else None,
    }


@router.put("/{proposal_id}", response_model=ProposalResponse)
def revise_proposal(proposal_id: str, changes: ProposalRevision,
                    user: User = Depends(require("student")), db: Session = Depends(get_db)):
    p = _get(db, proposal_id, user, write=True)
    if p.status not in ("draft", "negotiation", "expired"):
        raise HTTPException(status_code=400, detail="Only a draft or a request under negotiation can be edited.")
    for field in ("title", "problem_statement", "methodology"):
        value = getattr(changes, field)
        if value is not None:
            setattr(p, field, value)
    if changes.team_members is not None:
        p.team_members = ", ".join(changes.team_members)
    db.commit()
    return _view(db, p)


# ---------------- milestones
@router.post("/{proposal_id}/milestones")
def add_milestone(proposal_id: str, m: MilestoneIn, user: User = Depends(get_current_user),
                  db: Session = Depends(get_db)):
    _get(db, proposal_id, user, write=True)
    row = Milestone(proposal_id=proposal_id, title=m.title, description=m.description, due_date=m.due_date)
    db.add(row)
    db.commit()
    return _milestone(row)


@router.patch("/{proposal_id}/milestones/{milestone_id}")
def update_milestone(proposal_id: str, milestone_id: str, changes: MilestoneUpdate,
                     user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    p = _get(db, proposal_id, user, write=True)
    row = db.query(Milestone).filter(Milestone.id == milestone_id, Milestone.proposal_id == proposal_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Milestone not found")
    for field, value in changes.model_dump(exclude_none=True).items():
        setattr(row, field, value)
    db.commit()
    if changes.is_completed is not None:
        state = "COMPLETED" if changes.is_completed else "REOPENED"
        record_audit_event(db, f"MILESTONE_{state}", user.id, {"proposal_id": p.id, "milestone": row.title})
    return _milestone(row)


@router.delete("/{proposal_id}/milestones/{milestone_id}")
def delete_milestone(proposal_id: str, milestone_id: str, user: User = Depends(get_current_user),
                     db: Session = Depends(get_db)):
    _get(db, proposal_id, user, write=True)
    db.query(Milestone).filter(Milestone.id == milestone_id, Milestone.proposal_id == proposal_id).delete()
    db.commit()
    return {"success": True}


# ---------------- shared links
def _link(link: WorkspaceLink) -> dict:
    return {"id": link.id, "title": link.title, "url": link.url, "added_by": link.added_by,
            "created_at": link.created_at}


@router.get("/{proposal_id}/links")
def list_links(proposal_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get(db, proposal_id, user)
    rows = db.query(WorkspaceLink).filter(WorkspaceLink.proposal_id == proposal_id)
    return [_link(r) for r in rows.order_by(WorkspaceLink.created_at.desc()).all()]


@router.post("/{proposal_id}/links")
def add_link(proposal_id: str, link: LinkIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get(db, proposal_id, user, write=True)
    if not link.url.lower().startswith(("http://", "https://")):
        raise HTTPException(status_code=400, detail="Link must start with http:// or https://")
    row = WorkspaceLink(proposal_id=proposal_id, title=link.title, url=link.url, added_by=user.name)
    db.add(row)
    db.commit()
    return _link(row)


@router.delete("/{proposal_id}/links/{link_id}")
def delete_link(proposal_id: str, link_id: str, user: User = Depends(get_current_user),
                db: Session = Depends(get_db)):
    _get(db, proposal_id, user, write=True)
    db.query(WorkspaceLink).filter(WorkspaceLink.id == link_id, WorkspaceLink.proposal_id == proposal_id).delete()
    db.commit()
    return {"success": True}


# ---------------- student's evaluation of the advisor
def _evaluation(e: Evaluation) -> dict:
    return {"id": e.id, "rating": e.rating, "comment": e.comment, "created_at": e.created_at}


@router.get("/{proposal_id}/evaluation")
def get_evaluation(proposal_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get(db, proposal_id, user)
    row = db.query(Evaluation).filter(Evaluation.proposal_id == proposal_id).first()
    return _evaluation(row) if row else None


@router.post("/{proposal_id}/evaluation")
def submit_evaluation(proposal_id: str, data: EvaluationIn, user: User = Depends(require("student")),
                      db: Session = Depends(get_db)):
    p = _get(db, proposal_id, user, write=True)
    if p.status != "accepted":
        raise HTTPException(status_code=400, detail="You can evaluate only an accepted collaboration.")
    if db.query(Evaluation).filter(Evaluation.proposal_id == p.id).first():
        raise HTTPException(status_code=400, detail="This collaboration is already evaluated.")
    row = Evaluation(proposal_id=p.id, student_id=user.id, advisor_id=p.primary_advisor_id,
                     rating=data.rating, comment=data.comment)
    db.add(row)
    db.commit()
    record_audit_event(db, "COLLABORATION_EVALUATED", user.id, {"proposal_id": p.id, "rating": data.rating})
    return _evaluation(row)


# ---------------- supervisor contribution endorsement
def _endorsement(e: ContributionEndorsement) -> dict:
    try:
        ratings = json.loads(e.ratings_json)
    except (TypeError, ValueError):
        ratings = []
    return {
        "id": e.id, "proposal_id": e.proposal_id, "supervisor_id": e.supervisor_id,
        "supervisor_name": e.supervisor_name, "milestone_title": e.milestone_title, "ratings": ratings,
        "merkle_block_index": e.merkle_block_index, "block_hash": e.block_hash, "created_at": e.created_at,
    }


@router.post("/{proposal_id}/endorse-contributions", response_model=ContributionEndorsementResponse)
def endorse_contributions(proposal_id: str, data: ContributionEndorsementCreate,
                          user: User = Depends(require(*ADVISORS, "coordinator")), db: Session = Depends(get_db)):
    """Supervisor grades member contributions; the result is written to the audit chain."""
    p = _get(db, proposal_id, user, write=True)
    if not data.signature_confirmed:
        raise HTTPException(status_code=400, detail="Confirm your signature to endorse.")
    ratings = [r.model_dump() for r in data.ratings]
    block = record_audit_event(db, "SUPERVISOR_CONTRIBUTION_ENDORSED", user.id, {
        "proposal_id": p.id, "milestone_title": data.milestone_title, "ratings": ratings})
    row = ContributionEndorsement(
        proposal_id=p.id, supervisor_id=user.id, supervisor_name=user.name,
        milestone_title=data.milestone_title, ratings_json=json.dumps(ratings),
        merkle_block_index=block.block_index, block_hash=block.block_hash)
    db.add(row)
    db.commit()
    db.refresh(row)
    notify(db, p.student_id, "Contribution endorsed", f"{user.name} endorsed '{data.milestone_title}'.",
           "/student/contributions", "success")
    return _endorsement(row)


@router.get("/{proposal_id}/endorsements")
def list_endorsements(proposal_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get(db, proposal_id, user)
    rows = db.query(ContributionEndorsement).filter(ContributionEndorsement.proposal_id == proposal_id)
    return [_endorsement(e) for e in rows.order_by(ContributionEndorsement.created_at.desc()).all()]


@router.get("/{proposal_id}/endorsements/latest")
def latest_endorsement(proposal_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = list_endorsements(proposal_id, user, db)
    return rows[0] if rows else None
