"""The signed-in user's own profile."""
import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, ADVISORS
from app.db.session import get_db
from app.models.models import User, StudentProfile, FacultyProfile
from app.schemas.schemas import ProfileUpdate
from app.services.activity import refresh_quota_status

router = APIRouter(prefix="/profile", tags=["Profile"])


def _split(text):
    return [x.strip() for x in (text or "").split(",") if x.strip()]


def _join(items):
    return ", ".join(x.strip() for x in items if x.strip())


def _profile_row(db: Session, user: User):
    if user.role == "student":
        model, defaults = StudentProfile, {"student_id": ""}
    elif user.role in ADVISORS:
        model, defaults = FacultyProfile, {"slots_total": 5, "is_industry": user.role == "mentor"}
    else:
        return None
    row = db.query(model).filter(model.user_id == user.id).first()
    if not row:
        row = model(user_id=user.id, **defaults)
        db.add(row)
        db.commit()
    return row


def _view(db: Session, user: User) -> dict:
    data = {"id": user.id, "name": user.name, "email": user.email, "role": user.role, "department": user.department}
    row = _profile_row(db, user)
    if user.role == "student":
        data.update(student_id=row.student_id or "", batch=row.batch, section=row.section or "",
                    degree=row.degree or "", skills=_split(row.skills), github=row.github or "",
                    linkedin=row.linkedin or "")
    elif user.role in ADVISORS:
        try:
            publications = json.loads(row.publications_data or "[]")
        except ValueError:
            publications = []
        data.update(title=row.title, bio=row.bio or "", office_room=row.office_room or "", h_index=row.h_index,
                    skills=_split(row.skills), research_areas=_split(row.research_areas),
                    publications=publications, tier=row.tier, tier_verified=bool(row.tier_verified),
                    slots_used=row.slots_used, slots_total=row.slots_total, quota_status=row.quota_status,
                    accepting=row.quota_status != "blackout")
    return data


@router.get("/me")
def my_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _view(db, user)


@router.put("/me")
def update_my_profile(changes: ProfileUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    data = changes.model_dump(exclude_none=True)
    user = db.merge(user)
    for field in ("name", "department"):
        if data.get(field, "").strip():
            setattr(user, field, data[field].strip())
    row = _profile_row(db, user)
    if user.role == "student":
        for field in ("student_id", "batch", "section", "degree", "github", "linkedin"):
            if field in data:
                setattr(row, field, data[field])
        if "skills" in data:
            row.skills = _join(data["skills"])
    elif user.role in ADVISORS:
        for field in ("title", "bio", "office_room", "h_index"):
            if field in data:
                setattr(row, field, data[field])
        for field in ("skills", "research_areas"):
            if field in data:
                setattr(row, field, _join(data[field]))
        if "publications" in data:
            row.publications_data = json.dumps(data["publications"])
        if "slots_total" in data:
            if data["slots_total"] < row.slots_used:
                raise HTTPException(status_code=400, detail=f"You already supervise {row.slots_used} teams.")
            row.slots_total = data["slots_total"]
        if "accepting" in data:
            row.quota_status = "available" if data["accepting"] else "blackout"
        refresh_quota_status(row)
    db.commit()
    return _view(db, user)
