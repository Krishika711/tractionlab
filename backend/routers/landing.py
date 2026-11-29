import json
import uuid
from typing import Optional
from fastapi import APIRouter, HTTPException, Request, Response, status
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, EmailStr

from db import get_conn
from services.tracking import get_or_create_visitor, log_event

router = APIRouter(tags=["landing"])
templates = Jinja2Templates(directory="templates")


class SignupRequest(BaseModel):
    email: str


@router.get("/l/{app_id}", response_class=HTMLResponse)
async def get_landing_page(app_id: str, request: Request):
    conn = get_conn()
    try:
        app_row = conn.execute("SELECT * FROM apps WHERE id = ?", (app_id,)).fetchone()
        if not app_row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"App with id '{app_id}' not found",
            )
        app = dict(app_row)

        variant_row = conn.execute(
            """
            SELECT * FROM variants
            WHERE app_id = ? AND kind = 'landing'
            ORDER BY rowid DESC
            LIMIT 1
            """,
            (app_id,),
        ).fetchone()

        content = {}
        variant_id = None
        if variant_row:
            variant_id = variant_row["id"]
            if variant_row["content"]:
                try:
                    content = json.loads(variant_row["content"])
                except Exception:
                    content = {}
    finally:
        conn.close()

    response = templates.TemplateResponse(
        request=request,
        name="landing.html",
        context={
            "app": app,
            "content": content,
        },
    )

    visitor_id = get_or_create_visitor(request, response)
    log_event(
        app_id=app_id,
        event_type="view",
        visitor_id=visitor_id,
        variant_id=variant_id,
    )

    return response


@router.post("/l/{app_id}/signup")
async def post_signup(app_id: str, body: SignupRequest, request: Request):
    email = body.email.strip().lower()
    if not email or "@" not in email:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Valid email address is required",
        )

    conn = get_conn()
    try:
        app_row = conn.execute("SELECT id FROM apps WHERE id = ?", (app_id,)).fetchone()
        if not app_row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"App with id '{app_id}' not found",
            )

        # Deduplicate repeated signups from the same email per app
        existing = conn.execute(
            "SELECT id FROM waitlist WHERE app_id = ? AND email = ?",
            (app_id, email),
        ).fetchone()

        if existing:
            return {
                "status": "already_registered",
                "message": "You're already on the waitlist!",
            }

        visitor_id = request.cookies.get("visitor_id") or str(uuid.uuid4())
        waitlist_id = str(uuid.uuid4())
        conn.execute(
            """
            INSERT INTO waitlist (id, app_id, visitor_id, email)
            VALUES (?, ?, ?, ?)
            """,
            (waitlist_id, app_id, visitor_id, email),
        )
        conn.commit()
    finally:
        conn.close()

    # Log signup event immediately
    log_event(app_id=app_id, event_type="signup", visitor_id=visitor_id)

    return {
        "status": "ok",
        "message": "You're on the waitlist!",
    }


@router.post("/l/{app_id}/price-click")
async def post_price_click(app_id: str, request: Request):
    conn = get_conn()
    try:
        app_row = conn.execute("SELECT id FROM apps WHERE id = ?", (app_id,)).fetchone()
        if not app_row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"App with id '{app_id}' not found",
            )
    finally:
        conn.close()

    visitor_id = request.cookies.get("visitor_id") or str(uuid.uuid4())
    log_event(app_id=app_id, event_type="price_click", visitor_id=visitor_id)

    return {
        "status": "ok",
        "message": "This product is not available yet. No payment has been taken.",
    }
