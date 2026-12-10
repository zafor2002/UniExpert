"""Shared request dependencies: who is calling, and are they allowed."""
from typing import Optional

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.db.session import get_db, SessionLocal
from app.models.models import User

STAFF = ("coordinator", "admin")
OVERSIGHT = ("coordinator", "admin", "auditor")
ADVISORS = ("faculty", "mentor")


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail,
                         headers={"WWW-Authenticate": "Bearer"})


def _user_for(token: str, db: Session) -> Optional[User]:
    payload = decode_access_token(token) if token else None
    if not payload or not payload.get("sub"):
        return None
    user = db.query(User).filter(User.id == str(payload["sub"])).first()
    return user if user and user.is_active is not False else None


def get_current_user(
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
    db: Session = Depends(get_db),
) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise _unauthorized("Please sign in first.")
    user = _user_for(authorization.split(" ", 1)[1].strip(), db)
    if not user:
        raise _unauthorized("Session expired or invalid. Please sign in again.")
    return user


def require(*roles: str):
    """Dependency that only lets the listed roles through."""
    def check(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="Your role is not allowed to do this.")
        return user
    return check


def user_from_token(token: Optional[str]) -> Optional[User]:
    """For WebSockets, which cannot send an Authorization header from the browser."""
    db = SessionLocal()
    try:
        return _user_for(token or "", db)
    finally:
        db.close()
