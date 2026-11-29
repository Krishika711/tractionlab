import uuid
from typing import Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from db import get_conn

router = APIRouter(tags=["events"])

ALLOWED_EVENT_TYPES = {"view", "ad_click", "reply"}


class EventCreate(BaseModel):
    app_id: str
    variant_id: Optional[str] = None
    type: str
    visitor_id: Optional[str] = None


@router.post("/events", status_code=status.HTTP_201_CREATED)
def record_event(body: EventCreate):
    if body.type not in ALLOWED_EVENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid event type '{body.type}'. Allowed types: {sorted(ALLOWED_EVENT_TYPES)}",
        )

    conn = get_conn()
    try:
        app_row = conn.execute("SELECT id FROM apps WHERE id = ?", (body.app_id,)).fetchone()
        if not app_row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"App with id '{body.app_id}' not found",
            )

        event_id = str(uuid.uuid4())
        conn.execute(
            """
            INSERT INTO events (id, app_id, variant_id, visitor_id, type)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                event_id,
                body.app_id,
                body.variant_id,
                body.visitor_id,
                body.type,
            ),
        )
        conn.commit()
        return {
            "id": event_id,
            "status": "ok",
        }
    finally:
        conn.close()
