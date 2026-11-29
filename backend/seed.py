#!/usr/bin/env python3
"""
seed.py - Seed TractionLab database with 3 apps, synthetic events, and 3 buyer needs.
Usage:
    python seed.py
"""

from datetime import datetime, timezone
import json
import uuid

from db import get_conn, init_db
from integrations.generators_stub import generate_variants
from integrations.scoring_stub import compute_score


def seed():
    print("Initializing database...")
    init_db()

    conn = get_conn()
    try:
        # 1. Seed Users
        builder_id = "user-builder-krishika"
        buyer_ids = ["user-buyer-1", "user-buyer-2", "user-buyer-3"]

        users = [
            (builder_id, "builder", "Krishika", "krishika@tractionlab.io"),
            (buyer_ids[0], "buyer", "Alex TechVentures", "alex@techventures.co"),
            (buyer_ids[1], "buyer", "Samantha Growth", "samantha@microacquisitions.com"),
            (buyer_ids[2], "buyer", "David Portfolio", "david@indieholdings.io"),
        ]

        for uid, role, name, email in users:
            conn.execute(
                """
                INSERT OR REPLACE INTO users (id, role, name, email)
                VALUES (?, ?, ?, ?)
                """,
                (uid, role, name, email),
            )

        # 2. Seed 3 Apps: One Strong, One Weak, One with < 30 visitors
        apps_data = [
            {
                "id": "app-notestack",
                "name": "NoteStack",
                "url": "https://notestack.app",
                "summary": "AI-powered second brain for builders. Fast Markdown notes with automatic topic graph.",
                "target_user": "Indie hackers and tech-savvy knowledge workers",
                "features": json.dumps(["AI semantic search", "Backlinks graph", "Markdown-first", "Local encryption"]),
                "price": 12.0,
                "reachable_audience": 8000,
                "margin": 0.80,
                "status": "testing",
                "visitors": 200,
                "signups": 28,
                "price_clicks": 8,
                "ad_clicks": 14,
                "replies": 3,
            },
            {
                "id": "app-pettrackr",
                "name": "PetTrackr",
                "url": "https://pettrackr.io",
                "summary": "Smart health, vaccine and dietary logging assistant for multi-pet households.",
                "target_user": "Busy pet owners and foster parents",
                "features": json.dumps(["Vaccine schedule alerts", "Food allergy tracker", "Vet report export"]),
                "price": 6.0,
                "reachable_audience": 12000,
                "margin": 0.65,
                "status": "testing",
                "visitors": 60,
                "signups": 4,
                "price_clicks": 0,
                "ad_clicks": 2,
                "replies": 0,
            },
            {
                "id": "app-gigdash",
                "name": "GigDash",
                "url": "https://gigdash.dev",
                "summary": "Unified dashboard to track client contracts, invoices, and payment statuses.",
                "target_user": "Freelance software engineers and consultants",
                "features": json.dumps(["Stripe connect", "Automatic invoice PDF", "Milestone tracker"]),
                "price": 15.0,
                "reachable_audience": 4000,
                "margin": 0.70,
                "status": "testing",
                "visitors": 18,  # < 30 visitors: triggers "Insufficient data"
                "signups": 2,
                "price_clicks": 0,
                "ad_clicks": 1,
                "replies": 0,
            },
        ]

        for app in apps_data:
            conn.execute(
                """
                INSERT OR REPLACE INTO apps (
                    id, owner_id, name, url, summary, target_user,
                    features, price, reachable_audience, margin, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    app["id"],
                    builder_id,
                    app["name"],
                    app["url"],
                    app["summary"],
                    app["target_user"],
                    app["features"],
                    app["price"],
                    app["reachable_audience"],
                    app["margin"],
                    app["status"],
                ),
            )

            # Generate landing and ad variants
            variants = generate_variants(
                app_id=app["id"],
                app_name=app["name"],
                summary=app["summary"],
                target_user=app["target_user"],
            )
            landing_variant_id = None
            for v in variants:
                vid = f"var-{app['id']}-{v['kind']}"
                if v["kind"] == "landing":
                    landing_variant_id = vid
                conn.execute(
                    """
                    INSERT OR REPLACE INTO variants (id, app_id, kind, content, resonance_mean)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (vid, app["id"], v["kind"], v["content"], v.get("resonance_mean")),
                )

            # Insert synthetic events
            for i in range(app["visitors"]):
                visitor_id = f"vis-{app['id']}-{i:04d}"
                conn.execute(
                    """
                    INSERT INTO events (id, app_id, variant_id, visitor_id, type)
                    VALUES (?, ?, ?, ?, 'view')
                    """,
                    (str(uuid.uuid4()), app["id"], landing_variant_id, visitor_id),
                )

            for i in range(app["signups"]):
                visitor_id = f"vis-{app['id']}-{i:04d}"
                conn.execute(
                    """
                    INSERT INTO events (id, app_id, variant_id, visitor_id, type)
                    VALUES (?, ?, ?, ?, 'signup')
                    """,
                    (str(uuid.uuid4()), app["id"], landing_variant_id, visitor_id),
                )
                conn.execute(
                    """
                    INSERT OR REPLACE INTO waitlist (id, app_id, visitor_id, email)
                    VALUES (?, ?, ?, ?)
                    """,
                    (str(uuid.uuid4()), app["id"], visitor_id, f"lead{i}@{app['id']}.example"),
                )

            for i in range(app["price_clicks"]):
                visitor_id = f"vis-{app['id']}-{i:04d}"
                conn.execute(
                    """
                    INSERT INTO events (id, app_id, variant_id, visitor_id, type)
                    VALUES (?, ?, ?, ?, 'price_click')
                    """,
                    (str(uuid.uuid4()), app["id"], landing_variant_id, visitor_id),
                )

            for i in range(app["ad_clicks"]):
                conn.execute(
                    """
                    INSERT INTO events (id, app_id, variant_id, visitor_id, type)
                    VALUES (?, ?, ?, NULL, 'ad_click')
                    """,
                    (str(uuid.uuid4()), app["id"], f"var-{app['id']}-ad"),
                )

            for i in range(app["replies"]):
                conn.execute(
                    """
                    INSERT INTO events (id, app_id, variant_id, visitor_id, type)
                    VALUES (?, ?, NULL, NULL, 'reply')
                    """,
                    (str(uuid.uuid4()), app["id"]),
                )

            # Calculate and store baseline score
            score_inputs = {
                "app_id": app["id"],
                "visitors": app["visitors"],
                "signups": app["signups"],
                "price_clicks": app["price_clicks"],
                "ad_clicks": app["ad_clicks"],
                "outreach_replies": app["replies"],
                "price": app["price"],
                "reachable_audience": app["reachable_audience"],
                "margin": app["margin"],
            }
            score_res = compute_score(score_inputs)
            score_id = f"score-{app['id']}"
            now_iso = datetime.now(timezone.utc).isoformat()
            conn.execute(
                """
                INSERT OR REPLACE INTO scores (
                    id, app_id, computed_at, score_low, score_mid, score_high,
                    confidence, inputs, revenue_low, revenue_mid, revenue_high,
                    value_low, value_mid, value_high
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    score_id,
                    app["id"],
                    now_iso,
                    score_res.get("score_low", 0.0),
                    score_res.get("score_mid", 0.0),
                    score_res.get("score_high", 0.0),
                    score_res.get("confidence", "Low"),
                    json.dumps(score_inputs),
                    score_res.get("revenue_low", 0.0),
                    score_res.get("revenue_mid", 0.0),
                    score_res.get("revenue_high", 0.0),
                    score_res.get("value_low", 0.0),
                    score_res.get("value_mid", 0.0),
                    score_res.get("value_high", 0.0),
                ),
            )
            status_to_set = "scored" if app["visitors"] >= 30 else "testing"
            conn.execute("UPDATE apps SET status = ? WHERE id = ?", (status_to_set, app["id"]))

        # 3. Seed 3 Buyer Needs
        needs_data = [
            (
                "need-productivity-ai",
                buyer_ids[0],
                "Looking for a fast B2B or prosumer productivity tool with AI notes, search, and knowledge graph capabilities.",
                10000.0,
                60000.0,
                "Productivity & AI",
            ),
            (
                "need-pet-wellness",
                buyer_ids[1],
                "Seeking consumer mobile or web applications in the pet health, care routine, or veterinary space.",
                5000.0,
                25000.0,
                "Pet Care & Health",
            ),
            (
                "need-freelance-fintech",
                buyer_ids[2],
                "Acquiring micro-SaaS tools helping remote freelancers manage contracts, invoicing, and client receivables.",
                8000.0,
                40000.0,
                "B2B SaaS / Freelance",
            ),
        ]

        for nid, buyer_id, text, bmin, bmax, cat in needs_data:
            conn.execute(
                """
                INSERT OR REPLACE INTO buyers_needs (id, buyer_id, text, budget_min, budget_max, category)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (nid, buyer_id, text, bmin, bmax, cat),
            )

        conn.commit()
        print("Successfully seeded:")
        print(" - 4 Users (1 builder, 3 buyers)")
        print(" - 3 Apps (NoteStack [Strong], PetTrackr [Weak], GigDash [<30 visitors])")
        print(" - Synthetic events (views, waitlist signups, fake-door price clicks)")
        print(" - 3 Buyer needs")
    finally:
        conn.close()


if __name__ == "__main__":
    seed()
