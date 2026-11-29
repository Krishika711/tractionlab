import os
import pytest
from fastapi.testclient import TestClient

from db import init_db, get_conn
from main import app
from services.metrics import get_app_metrics


@pytest.fixture(autouse=True)
def setup_db():
    init_db()


@pytest.fixture
def client():
    return TestClient(app, raise_server_exceptions=False)


def create_test_app(client, name="Test App", price=15.0, audience=5000):
    res = client.post(
        "/apps",
        json={
            "owner_id": "builder-test-user",
            "name": name,
            "url": "https://example.com",
            "price": price,
            "reachable_audience": audience,
            "margin": 0.70,
        },
    )
    assert res.status_code == 201
    return res.json()["id"]


def test_root_endpoint(client):
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["service"] == "TractionLab API"


def test_create_app_returns_id(client):
    app_id = create_test_app(client, "Validator App")
    assert app_id is not None
    assert isinstance(app_id, str)


def test_unknown_app_returns_404(client):
    res_landing = client.get("/l/unknown-app-1234")
    assert res_landing.status_code == 404
    assert "error" in res_landing.json()

    res_signup = client.post("/l/unknown-app-1234/signup", json={"email": "test@test.com"})
    assert res_signup.status_code == 404
    assert "error" in res_signup.json()

    res_price = client.post("/l/unknown-app-1234/price-click")
    assert res_price.status_code == 404
    assert "error" in res_price.json()

    res_listing = client.get("/apps/unknown-app-1234/listing")
    assert res_listing.status_code == 404
    assert "error" in res_listing.json()


def test_visitor_cookie_is_set_once(client):
    app_id = create_test_app(client, "Cookie Test App")

    # First visit: cookie should be issued
    res1 = client.get(f"/l/{app_id}")
    assert res1.status_code == 200
    assert "visitor_id" in res1.cookies
    vid1 = res1.cookies["visitor_id"]
    assert vid1

    # Second visit: same client already has the cookie
    res2 = client.get(f"/l/{app_id}")
    assert res2.status_code == 200
    # Cookie should remain identical in client jar
    assert client.cookies.get("visitor_id") == vid1


def test_view_signup_and_price_click_events_recorded(client):
    app_id = create_test_app(client, "Demand Funnel App")

    # 1. View
    res_view = client.get(f"/l/{app_id}")
    assert res_view.status_code == 200
    assert "visitor_id" in res_view.cookies
    vid = res_view.cookies["visitor_id"]

    # 2. Signup
    res_signup = client.post(
        f"/l/{app_id}/signup",
        json={"email": "founder@startup.io"},
    )
    assert res_signup.status_code == 200
    assert res_signup.json()["status"] == "ok"

    # 3. Fake-door price click
    res_price = client.post(
        f"/l/{app_id}/price-click",
    )
    assert res_price.status_code == 200
    assert "not available yet" in res_price.json()["message"]
    assert "no payment has been taken" in res_price.json()["message"].lower()

    # Verify metrics aggregate
    metrics = get_app_metrics(app_id)
    assert metrics["visitors"] >= 1
    assert metrics["signups"] >= 1
    assert metrics["price_clicks"] >= 1


def test_duplicate_signup_is_deduped(client):
    app_id = create_test_app(client, "Dedup Test App")
    email = "repeat@builder.com"

    # First signup
    res1 = client.post(f"/l/{app_id}/signup", json={"email": email})
    assert res1.status_code == 200
    assert res1.json()["status"] == "ok"

    # Second signup with same email
    res2 = client.post(f"/l/{app_id}/signup", json={"email": email})
    assert res2.status_code == 200
    assert res2.json()["status"] == "already_registered"

    # Check database waitlist table count for this email
    conn = get_conn()
    try:
        count = conn.execute(
            "SELECT COUNT(*) FROM waitlist WHERE app_id = ? AND email = ?",
            (app_id, email),
        ).fetchone()[0]
        assert count == 1
    finally:
        conn.close()


def test_intake_and_variant_generation(client):
    app_id = create_test_app(client, "Intake App")

    # Run intake
    res_intake = client.post(
        f"/apps/{app_id}/intake",
        json={"raw_text": "An automated testing tool for software developers"},
    )
    assert res_intake.status_code == 200
    assert res_intake.json()["status"] == "ok"
    assert "summary" in res_intake.json()["extracted"]

    # Run variant generation
    res_gen = client.post(f"/apps/{app_id}/generate")
    assert res_gen.status_code == 200
    assert res_gen.json()["status"] == "ok"
    assert len(res_gen.json()["variant_ids"]) >= 1


def test_events_endpoint(client):
    app_id = create_test_app(client, "Events App")

    # Valid event types: view, ad_click, reply
    res_ad = client.post(
        "/events",
        json={"app_id": app_id, "type": "ad_click", "visitor_id": "test-vis-1"},
    )
    assert res_ad.status_code == 201
    assert res_ad.json()["status"] == "ok"

    res_reply = client.post(
        "/events",
        json={"app_id": app_id, "type": "reply"},
    )
    assert res_reply.status_code == 201

    # Disallowed event type
    res_bad = client.post(
        "/events",
        json={"app_id": app_id, "type": "illegal_type"},
    )
    assert res_bad.status_code == 422
    assert "error" in res_bad.json()


def test_score_thin_app_returns_insufficient_data(client):
    app_id = create_test_app(client, "Thin App")
    # App has 0 events (< 30 visitors)
    res = client.post(f"/apps/{app_id}/score")
    assert res.status_code == 200
    data = res.json()
    assert data["confidence"] == "Insufficient data"
    assert data["score_mid"] == 0.0


def test_score_and_listing_for_populated_app(client):
    app_id = create_test_app(client, "Scored App")

    # Add 40 visitors, 8 signups, 2 price clicks
    conn = get_conn()
    try:
        import uuid
        for i in range(40):
            vid = f"vis-score-{i}"
            conn.execute(
                "INSERT INTO events (id, app_id, visitor_id, type) VALUES (?, ?, ?, 'view')",
                (str(uuid.uuid4()), app_id, vid),
            )
        for i in range(8):
            vid = f"vis-score-{i}"
            conn.execute(
                "INSERT INTO events (id, app_id, visitor_id, type) VALUES (?, ?, ?, 'signup')",
                (str(uuid.uuid4()), app_id, vid),
            )
        for i in range(2):
            vid = f"vis-score-{i}"
            conn.execute(
                "INSERT INTO events (id, app_id, visitor_id, type) VALUES (?, ?, ?, 'price_click')",
                (str(uuid.uuid4()), app_id, vid),
            )
        conn.commit()
    finally:
        conn.close()

    # Compute score
    res_score = client.post(f"/apps/{app_id}/score")
    assert res_score.status_code == 200
    score_data = res_score.json()
    assert score_data["score_mid"] > 0
    assert score_data["confidence"] in ["High", "Medium", "Low"]

    # Check verified listing endpoint
    res_listing = client.get(f"/apps/{app_id}/listing")
    assert res_listing.status_code == 200
    listing_data = res_listing.json()
    assert listing_data["app_id"] == app_id
    assert listing_data["raw_metrics"]["visitors"] == 40
    assert listing_data["raw_metrics"]["signups"] == 8
    assert listing_data["raw_metrics"]["price_clicks"] == 2


def test_buyer_needs_and_matching(client):
    # 1. Create a buyer need
    res_need = client.post(
        "/needs",
        json={
            "buyer_id": "buyer-123",
            "text": "Seeking an AI note taking application for builders",
            "budget_min": 10000.0,
            "budget_max": 50000.0,
            "category": "Productivity",
        },
    )
    assert res_need.status_code == 201
    need_id = res_need.json()["id"]

    # 2. Query matches for this need
    res_matches = client.get(f"/needs/{need_id}/matches")
    assert res_matches.status_code == 200
    assert isinstance(res_matches.json(), list)

    # 3. Query matches for an app
    app_id = create_test_app(client, "Note App")
    res_app_matches = client.get(f"/apps/{app_id}/matches")
    assert res_app_matches.status_code == 200
    assert isinstance(res_app_matches.json(), list)


def test_health_endpoint(client):
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["database"] == "connected"


def test_get_app_metrics_endpoint(client):
    app_id = create_test_app(client, "Metrics Endpoint App")

    # Log some events
    res_view = client.get(f"/l/{app_id}")
    assert res_view.status_code == 200

    client.post(f"/l/{app_id}/signup", json={"email": "metric_user@test.com"})
    client.post(f"/l/{app_id}/price-click")

    res = client.get(f"/apps/{app_id}/metrics")
    assert res.status_code == 200
    data = res.json()
    assert data["app_id"] == app_id
    assert data["visitors"] >= 1
    assert data["signups"] >= 1
    assert data["price_clicks"] >= 1
    assert "metrics" in data


def test_score_app_with_optional_fields(client):
    app_id = create_test_app(client, "Extended Score App")

    # Insert 35 visitors, 5 signups, 1 price click
    conn = get_conn()
    try:
        import uuid
        for i in range(35):
            vid = f"vis-opt-{i}"
            conn.execute(
                "INSERT INTO events (id, app_id, visitor_id, type) VALUES (?, ?, ?, 'view')",
                (str(uuid.uuid4()), app_id, vid),
            )
        for i in range(5):
            vid = f"vis-opt-{i}"
            conn.execute(
                "INSERT INTO events (id, app_id, visitor_id, type) VALUES (?, ?, ?, 'signup')",
                (str(uuid.uuid4()), app_id, vid),
            )
        conn.commit()
    finally:
        conn.close()

    # Score with builder-supplied optional fields
    body = {
        "ad_impressions": 200,
        "messages_sent": 50,
        "market_pull_discussions": 15,
        "competitor_count": 3,
        "resonance_mean": 7.5,
    }
    res = client.post(f"/apps/{app_id}/score", json=body)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert "inputs" in data
    assert data["inputs"]["ad_impressions"] == 200
    assert data["inputs"]["messages_sent"] == 50
    assert data["inputs"]["market_pull_discussions"] == 15
    assert data["inputs"]["competitor_count"] == 3
    assert data["inputs"]["resonance_mean"] == 7.5
    assert data["inputs"]["visitors"] == 35
    assert data["inputs"]["signups"] == 5

    # Verify app status updated to 'scored'
    conn = get_conn()
    try:
        status_row = conn.execute("SELECT status FROM apps WHERE id = ?", (app_id,)).fetchone()
        assert status_row["status"] == "scored"
    finally:
        conn.close()

