# REPLACE WITH BASANT'S MODULE
# When Basant's LLM generators are ready, replace this file and update the import
# in routers/apps.py to point to Basant's real module.

import json


def extract_intake(raw_text: str, app_name: str = "") -> dict:
    """Fake intake extractor — returns hardcoded realistic data.
    REPLACE WITH BASANT'S MODULE.
    """
    return {
        "summary": (
            f"{app_name or 'This app'} helps indie builders validate demand before writing code. "
            "It runs a lightweight demand test: a waitlist landing page, a fake-door price button, "
            "and an ad variant — then computes a Demand Score so you know whether to build or pivot."
        ),
        "target_user": "Pre-revenue indie makers and solo founders who want signal before code",
        "features": json.dumps([
            "One-click landing page generation",
            "Fake-door pre-order button (no payment collected)",
            "Demand Score with revenue projections",
            "Waitlist email capture",
            "Buyer-need matching marketplace",
        ]),
    }


def generate_variants(app_id: str, app_name: str, summary: str, target_user: str) -> list:
    """Fake variant generator — returns one landing + one ad variant.
    REPLACE WITH BASANT'S MODULE.
    """
    landing_content = {
        "headline": f"Would you pay for {app_name}?",
        "subheadline": summary[:120] if summary else "Validate your idea before you build.",
        "benefits": [
            "Know if your market is real before writing a line of code",
            "Get a Demand Score backed by real click data",
            "Free during beta — sign up to reserve your spot",
        ],
        "cta_waitlist": "Join the Waitlist",
        "cta_preorder": "Pre-order Now",
        "price_display": "Early-bird pricing coming soon",
    }
    ad_content = {
        "headline": f"Tired of building things nobody wants? Try {app_name}.",
        "body": (
            f"Stop guessing. {app_name} runs a 48-hour demand test and tells you "
            "exactly how many people would pay — before you build. Join the waitlist free."
        ),
        "cta": "Get My Demand Score",
        "target": target_user or "indie makers",
    }
    return [
        {"kind": "landing", "content": json.dumps(landing_content)},
        {"kind": "ad",      "content": json.dumps(ad_content)},
    ]
