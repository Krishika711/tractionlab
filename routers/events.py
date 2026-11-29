import uuid
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from db import get_conn

router = APIRouter(tags=["events"])

ALLOWED_TYPES = {"view", "ad_click", "reply"}


class EventBody(BaseModel):
    app_id: str
    variant_id: Optional[str] = None
    type: str
    visitor_id: Optional[str] = None


@router.post("/events", status_code=201)
def log_event_endpoint(body: EventBody):
    if body.type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=422,
            detail=f"type must be one of {sorted(ALLOWED_TYPES)}",
        )
    conn = get_conn()
    try:
        app = conn.execute("SELECT id FROM apps WHERE id=?", (body.app_id,)).fetchone()
        if not app:
            raise HTTPException(status_code=404, detail=f"App '{body.app_id}' not found")
        event_id = str(uuid.uuid4())
        conn.execute(
            "INSERT INTO events (id, app_id, variant_id, visitor_id, type) VALUES (?,?,?,?,?)",
            (event_id, body.app_id, body.variant_id, body.visitor_id, body.type),
        )
        conn.commit()
    finally:
        conn.close()
    return {"id": event_id}
