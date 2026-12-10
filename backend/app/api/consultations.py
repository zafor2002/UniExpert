"""Advisors publish time slots; students book them."""
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require, ADVISORS
from app.db.session import get_db
from app.models.models import ConsultationSlot, User
from app.schemas.schemas import SlotIn, ConsultationBooking
from app.services.activity import notify

router = APIRouter(prefix="/consultations", tags=["Consultation"])


def _view(db: Session, s: ConsultationSlot) -> dict:
    people = {u.id: u.name for u in db.query(User).filter(User.id.in_([s.faculty_id, s.booked_by_id or ""])).all()}
    return {"id": s.id, "faculty_id": s.faculty_id, "faculty_name": people.get(s.faculty_id),
            "date": s.day, "start_time": s.start_time, "end_time": s.end_time, "is_booked": bool(s.is_booked),
            "booked_by_id": s.booked_by_id, "booked_by_name": people.get(s.booked_by_id), "agenda": s.agenda or ""}


def _get(db: Session, slot_id: str) -> ConsultationSlot:
    slot = db.query(ConsultationSlot).filter(ConsultationSlot.id == slot_id).first()
    if not slot:
        raise HTTPException(status_code=404, detail="Time slot not found")
    return slot


def _upcoming(query):
    return query.filter(ConsultationSlot.day >= date.today().isoformat()).order_by(
        ConsultationSlot.day, ConsultationSlot.start_time)


@router.get("/slots/{faculty_id}")
def slots_of(faculty_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = _upcoming(db.query(ConsultationSlot).filter(ConsultationSlot.faculty_id == faculty_id)).all()
    result = [_view(db, s) for s in rows]
    for item in result:  # other people's bookings stay private
        if user.id not in (item["faculty_id"], item["booked_by_id"]):
            item["booked_by_name"], item["booked_by_id"], item["agenda"] = None, None, ""
    return result


@router.get("/mine")
def my_consultations(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Advisor: all own slots. Student: the slots they booked."""
    query = db.query(ConsultationSlot).filter(
        or_(ConsultationSlot.faculty_id == user.id, ConsultationSlot.booked_by_id == user.id))
    return [_view(db, s) for s in _upcoming(query).all()]


@router.post("/slots")
def create_slot(data: SlotIn, user: User = Depends(require(*ADVISORS)), db: Session = Depends(get_db)):
    if data.end_time <= data.start_time:
        raise HTTPException(status_code=400, detail="End time must be after start time.")
    if data.date < date.today().isoformat():
        raise HTTPException(status_code=400, detail="Choose today or a later date.")
    clash = db.query(ConsultationSlot).filter(
        ConsultationSlot.faculty_id == user.id, ConsultationSlot.day == data.date,
        ConsultationSlot.start_time < data.end_time, ConsultationSlot.end_time > data.start_time).first()
    if clash:
        raise HTTPException(status_code=400, detail="This overlaps another slot of yours.")
    slot = ConsultationSlot(faculty_id=user.id, day=data.date, start_time=data.start_time, end_time=data.end_time)
    db.add(slot)
    db.commit()
    return _view(db, slot)


@router.delete("/slots/{slot_id}")
def delete_slot(slot_id: str, user: User = Depends(require(*ADVISORS)), db: Session = Depends(get_db)):
    slot = _get(db, slot_id)
    if slot.faculty_id != user.id:
        raise HTTPException(status_code=403, detail="This is not your slot.")
    if slot.is_booked:
        notify(db, slot.booked_by_id, "Consultation cancelled",
               f"{user.name} cancelled {slot.day} {slot.start_time}.", "/student/consultation", "warning")
    db.delete(slot)
    db.commit()
    return {"success": True}


@router.post("/slots/{slot_id}/book")
def book_slot(slot_id: str, data: ConsultationBooking, user: User = Depends(require("student")),
              db: Session = Depends(get_db)):
    slot = _get(db, slot_id)
    # one conditional UPDATE, so two students cannot both get the slot
    updated = db.query(ConsultationSlot).filter(
        ConsultationSlot.id == slot_id, ConsultationSlot.is_booked.isnot(True)
    ).update({"is_booked": True, "booked_by_id": user.id, "agenda": data.agenda or ""},
             synchronize_session=False)
    db.commit()
    if not updated:
        raise HTTPException(status_code=409, detail="This slot has just been booked.")
    db.refresh(slot)
    notify(db, slot.faculty_id, "Consultation booked", f"{user.name} booked {slot.day} {slot.start_time}.",
           "/faculty/calendar")
    return _view(db, slot)


@router.post("/slots/{slot_id}/cancel")
def cancel_booking(slot_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    slot = _get(db, slot_id)
    if user.id not in (slot.faculty_id, slot.booked_by_id):
        raise HTTPException(status_code=403, detail="This is not your booking.")
    by_advisor = user.id == slot.faculty_id
    other = slot.booked_by_id if by_advisor else slot.faculty_id
    slot.is_booked, slot.booked_by_id, slot.agenda = False, None, ""
    db.commit()
    notify(db, other, "Consultation cancelled", f"{user.name} cancelled {slot.day} {slot.start_time}.",
           "/student/consultation" if by_advisor else "/faculty/calendar", "warning")
    return _view(db, slot)
