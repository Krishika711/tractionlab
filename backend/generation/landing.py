"""Landing page generation module."""
from typing import Optional, List
from .schemas import LandingPageContent
from .llm_client import LLMClient
from .prompts import LANDING_PAGE_PROMPT


def generate_landing_page(
    name: str,
    summary: str,
    features: List[str],
    target_user: str,
    price: float = 499.0,
    client: Optional[LLMClient] = None
) -> LandingPageContent:
    """Generate structured landing page content for empirical pre-launch waitlist testing."""
    llm = client or LLMClient()
    prompt = LANDING_PAGE_PROMPT.format(
        name=name,
        summary=summary,
        features=", ".join(features),
        target_user=target_user,
        price=price
    )

    data = llm.generate_json(prompt)
    if isinstance(data, list) and len(data) > 0:
        data = data[0]

    return LandingPageContent.model_validate(data)
