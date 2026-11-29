import uuid
from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
import json

from db import get_conn
from services.tracking import get_or_create_visitor, log_event

router = APIRouter(tags=["landing"])
templates = Jinja2Templates(directory="templates")


class SignupBody(BaseModel):
    email: str


@router.get("/l/{app_id}", response_class=HTMLResponse)
async def landing_page(app_id: str, request: Request):
    conn = get_conn()
    try:
        app = conn.execute("SELECT * FROM apps WHERE id=?", (app_id,)).fetchone()
        if not app:
            raise HTTPException(status_code=404, detail="App not found")
        variant = conn.execute(
            "SELECT * FROM variants WHERE app_id=? AND kind='landing' LIMIT 1",
            (app_id,),
        ).fetchone()
    finally:
        conn.close()

    content = {}
    if variant and variant["content"]:
        try:
            content = json.loads(variant["content"])
        except Exception:
            content = {}

    response = templates.TemplateResponse(
        "landing.html",
        {
            "request": request,
            "app": dict(app),
            "content": content,
            "app_id": app_id,
        },
    )
    visitor_id = get_or_create_visitor(request, response)
    log_event(app_id, "view", visitor_id=visitor_id,
              variant_id=variant["id"] if variant else None)
    return response


@router.post("/l/{app_id}/signup")
async def signup(app_id: str, body: SignupBody, request: Request):
    conn = get_conn()
    try:
        app = conn.execute("SELECT id FROM apps WHERE id=?", (app_id,)).fetchone()
        if not app:
            raise HTTPException(status_code=404, detail="App not found")

        # Dedup: same email per app
        existing = conn.execute(
            "SELECT id FROM waitlist WHERE app_id=? AND email=?",
            (app_id, body.email.lower().strip()),
        ).fetchone()
        if existing:
            return {"status": "already_registered",
                    "message": "You're already on the waitlist!"}

        visitor_id = request.cookies.get("visitor_id") or str(uuid.uuid4())
        wl_id = str(uuid.uuid4())
        conn.execute(
            "INSERT INTO waitlist (id, app_id, visitor_id, email) VALUES (?,?,?,?)",
            (wl_id, app_id, visitor_id, body.email.lower().strip()),
        )
        conn.commit()
    finally:
        conn.close()

    log_event(app_id, "signup", visitor_id=visitor_id)
    return {"status": "ok", "message": "You're on the waitlist!"}


@router.post("/l/{app_id}/price-click")
async def price_click(app_id: str, request: Request):
    conn = get_conn()
    try:
        app = conn.execute("SELECT id FROM apps WHERE id=?", (app_id,)).fetchone()
        if not app:
            raise HTTPException(status_code=404, detail="App not found")
    finally:
        conn.close()

    visitor_id = request.cookies.get("visitor_id") or str(uuid.uuid4())
    log_event(app_id, "price_click", visitor_id=visitor_id)
    return {
        "status": "logged",
        "message": "This product is not available yet. No payment has been taken.",
    }
