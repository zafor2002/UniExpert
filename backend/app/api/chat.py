from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import json

from app.api.proposals import _get as get_proposal
from app.core.deps import get_current_user, user_from_token
from app.db.session import get_db, SessionLocal
from app.models.models import ChatMessage, User
from app.schemas.schemas import ChatMessageCreate, ChatMessageResponse
from app.websockets.manager import ws_manager

router = APIRouter(prefix="/chat", tags=["Team Meeting Chat"])


def check_channel(db: Session, channel_id: str, user: User):
    """A "project-<id>" channel belongs to that proposal; other channels are open to every account."""
    if channel_id.startswith("project-"):
        get_proposal(db, channel_id[len("project-"):], user)

@router.get("/messages/{channel_id}", response_model=List[ChatMessageResponse])
def get_channel_history(channel_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Fetches chronological chat history for a given team channel."""
    check_channel(db, channel_id, user)
    return db.query(ChatMessage).filter(ChatMessage.channel_id == channel_id).order_by(ChatMessage.timestamp.asc()).all()

@router.post("/messages", response_model=ChatMessageResponse)
async def post_message(
    msg_in: ChatMessageCreate,
    client_id: Optional[str] = None,
    client_msg_id: Optional[str] = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Submits a chat message via REST API and broadcasts to all WebSocket peers."""
    check_channel(db, msg_in.channel_id, user)
    msg = ChatMessage(
        channel_id=msg_in.channel_id,
        sender_id=user.id,
        sender_name=user.name,
        content=msg_in.content,
        timestamp=datetime.utcnow()
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)

    # Broadcast via WebSocket
    ts_str = msg.timestamp.isoformat()
    if not ts_str.endswith("Z"):
        ts_str += "Z"

    await ws_manager.broadcast(msg_in.channel_id, {
        "type": "new_message",
        "id": msg.id,
        "channel_id": msg.channel_id,
        "sender_id": msg.sender_id,
        "sender_name": msg.sender_name,
        "content": msg.content,
        "timestamp": ts_str,
        "client_id": client_id,
        "client_msg_id": client_msg_id,
        "pinned": msg.pinned
    })

    return msg

@router.websocket("/ws/{channel_id}")
async def chat_websocket_endpoint(websocket: WebSocket, channel_id: str, token: Optional[str] = None):
    """
    Bidirectional WebSocket connection for live team chat:
    - Real-time message streaming with persistence to SQLite
    - Typing indicators
    - Peer presence notifications
    """
    user = user_from_token(token)
    if not user:
        await websocket.close(code=4401)
        return
    db: Session = SessionLocal()
    try:
        check_channel(db, channel_id, user)
    except HTTPException:
        await websocket.close(code=4403)
        return
    finally:
        db.close()
    await ws_manager.connect(channel_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            msg_type = data.get("type", "message")

            if msg_type == "typing":
                # Broadcast typing notification to peers in channel
                await ws_manager.broadcast(channel_id, {
                    "type": "typing",
                    "channel_id": channel_id,
                    "sender_id": user.id,
                    "sender_name": user.name,
                    "client_id": data.get("client_id"),
                    "is_typing": data.get("is_typing", True)
                })

            elif msg_type == "ping":
                await websocket.send_json({"type": "pong", "timestamp": datetime.utcnow().isoformat()})

            elif msg_type in ("message", "chat_message") or "content" in data:
                content = data.get("content", "").strip()
                if not content:
                    continue
                sender_id, sender_name = user.id, user.name
                client_id = data.get("client_id")
                client_msg_id = data.get("client_msg_id")

                # Persist to SQLite
                db: Session = SessionLocal()
                try:
                    msg = ChatMessage(
                        channel_id=channel_id,
                        sender_id=sender_id,
                        sender_name=sender_name,
                        content=content,
                        timestamp=datetime.utcnow()
                    )
                    db.add(msg)
                    db.commit()
                    db.refresh(msg)

                    ts_str = msg.timestamp.isoformat()
                    if not ts_str.endswith("Z"):
                        ts_str += "Z"

                    payload = {
                        "type": "new_message",
                        "id": msg.id,
                        "channel_id": msg.channel_id,
                        "sender_id": msg.sender_id,
                        "sender_name": msg.sender_name,
                        "client_id": client_id,
                        "client_msg_id": client_msg_id,
                        "content": msg.content,
                        "timestamp": ts_str,
                        "pinned": msg.pinned
                    }
                finally:
                    db.close()

                # Broadcast to all connections in the channel
                await ws_manager.broadcast(channel_id, payload)

    except WebSocketDisconnect:
        ws_manager.disconnect(channel_id, websocket)
