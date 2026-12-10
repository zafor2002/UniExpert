"""Administrator work: user accounts, skill taxonomy and system health."""
import platform
import time

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.matching import get_or_index_faculty
from app.core.deps import require
from app.db.session import get_db
from app.models.models import (
    User, StudentProfile, FacultyProfile, Proposal, ChatMessage, AuditBlock, TaxonomyTerm,
)
from app.schemas.schemas import UserAdminUpdate, TaxonomyIn
from app.services.activity import record_audit_event
from app.services.merkle_tree import MerkleAuditService
from app.services.nlp_extractor import SKILL_PATTERNS, load_custom_terms
from app.websockets.manager import ws_manager

router = APIRouter(prefix="/admin", tags=["Administration"])
STARTED = time.time()
ROLES = ("student", "faculty", "mentor", "coordinator", "admin", "auditor")


def reload_taxonomy(db: Session):
    load_custom_terms((t.name, t.aliases) for t in db.query(TaxonomyTerm).all())


def _user(u: User) -> dict:
    return {"id": u.id, "name": u.name, "email": u.email, "role": u.role, "department": u.department,
            "is_active": u.is_active is not False, "created_at": u.created_at}


@router.get("/users")
def list_users(user: User = Depends(require("admin")), db: Session = Depends(get_db)):
    return [_user(u) for u in db.query(User).order_by(User.name).all()]


@router.put("/users/{user_id}")
def update_user(user_id: str, data: UserAdminUpdate, user: User = Depends(require("admin")),
                db: Session = Depends(get_db)):
    if user_id == user.id:
        raise HTTPException(status_code=400, detail="You cannot change your own account.")
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if data.role is not None:
        if data.role not in ROLES:
            raise HTTPException(status_code=400, detail="Unknown role")
        target.role = data.role
        if data.role == "student" and not db.query(StudentProfile).filter(StudentProfile.user_id == user_id).first():
            db.add(StudentProfile(user_id=user_id, student_id=""))
        if data.role in ("faculty", "mentor") and not db.query(FacultyProfile).filter(
                FacultyProfile.user_id == user_id).first():
            db.add(FacultyProfile(user_id=user_id, title="Faculty Member", slots_total=5,
                                  is_industry=data.role == "mentor"))
    if data.is_active is not None:
        target.is_active = data.is_active
    db.commit()
    record_audit_event(db, "USER_ACCOUNT_UPDATED", user.id,
                       {"user_id": user_id, **data.model_dump(exclude_none=True)})
    return _user(target)


def _taxonomy(db: Session) -> dict:
    return {
        "built_in": sorted(SKILL_PATTERNS.keys()),
        "custom": [{"id": t.id, "name": t.name, "aliases": t.aliases or ""}
                   for t in db.query(TaxonomyTerm).order_by(TaxonomyTerm.name).all()],
    }


@router.get("/taxonomy")
def get_taxonomy(user: User = Depends(require("admin", "coordinator")), db: Session = Depends(get_db)):
    return _taxonomy(db)


@router.post("/taxonomy")
def add_term(data: TaxonomyIn, user: User = Depends(require("admin", "coordinator")), db: Session = Depends(get_db)):
    name = data.name.strip()
    taken = {n.lower() for n in SKILL_PATTERNS} | {t.name.lower() for t in db.query(TaxonomyTerm).all()}
    if not name or name.lower() in taken:
        raise HTTPException(status_code=400, detail="This skill already exists.")
    db.add(TaxonomyTerm(name=name, aliases=data.aliases.strip()))
    db.commit()
    reload_taxonomy(db)
    record_audit_event(db, "TAXONOMY_TERM_ADDED", user.id, {"name": name})
    return _taxonomy(db)


@router.delete("/taxonomy/{term_id}")
def delete_term(term_id: str, user: User = Depends(require("admin", "coordinator")), db: Session = Depends(get_db)):
    db.query(TaxonomyTerm).filter(TaxonomyTerm.id == term_id).delete()
    db.commit()
    reload_taxonomy(db)
    record_audit_event(db, "TAXONOMY_TERM_REMOVED", user.id, {"term_id": term_id})
    return _taxonomy(db)


@router.post("/reindex")
def reindex(user: User = Depends(require("admin")), db: Session = Depends(get_db)):
    started = time.perf_counter()
    reload_taxonomy(db)
    count = len(get_or_index_faculty(db))
    return {"indexed": count, "milliseconds": round((time.perf_counter() - started) * 1000, 1)}


@router.get("/health")
def health(user: User = Depends(require("admin")), db: Session = Depends(get_db)):
    """Measured values only."""
    started = time.perf_counter()
    db.execute(text("SELECT 1"))
    db_ms = round((time.perf_counter() - started) * 1000, 2)

    started = time.perf_counter()
    indexed = len(get_or_index_faculty(db))
    index_ms = round((time.perf_counter() - started) * 1000, 1)

    blocks = db.query(AuditBlock).order_by(AuditBlock.block_index).all()
    chain_ok = not blocks or MerkleAuditService.verify_chain([
        {"block_index": b.block_index, "prev_hash": b.prev_hash, "block_hash": b.block_hash,
         "event_type": b.event_type, "actor_id": b.actor_id, "payload": b.payload,
         "timestamp": b.timestamp.isoformat()} for b in blocks])
    return {
        "uptime_seconds": int(time.time() - STARTED),
        "database_ms": db_ms,
        "database": db.get_bind().dialect.name,
        "indexed_experts": indexed,
        "index_build_ms": index_ms,
        "live_connections": ws_manager.connection_count(),
        "users": db.query(User).count(),
        "proposals": db.query(Proposal).count(),
        "chat_messages": db.query(ChatMessage).count(),
        "audit_blocks": len(blocks),
        "audit_chain_valid": chain_ok,
        "python": platform.python_version(),
    }
