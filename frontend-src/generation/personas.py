"""Synthetic persona testing module evaluating advertisement resonance."""
from typing import Optional, List
from .schemas import PersonaRating, PersonaEvaluationResult
from .llm_client import LLMClient
from .prompts import PERSONAS_PROMPT


def evaluate_with_personas(
    target_user: str,
    ad_headline: str,
    ad_copy: str,
    variant_id: str = "ad-variant-1",
    client: Optional[LLMClient] = None
) -> PersonaEvaluationResult:
    """Generate 10 simulated persona evaluations on a scale of 1-10 with reasons."""
    llm = client or LLMClient()
    prompt = PERSONAS_PROMPT.format(
        target_user=target_user,
        ad_headline=ad_headline,
        ad_copy=ad_copy,
        variant_id=variant_id
    )

    data = llm.generate_json(prompt)
    if isinstance(data, dict):
        for key in ("personas", "ratings", "data"):
            if key in data and isinstance(data[key], list):
                data = data[key]
                break
        if isinstance(data, dict):
            data = [data]

    ratings = [PersonaRating.model_validate(item) for item in data]
    mean_val = sum(r.rating for r in ratings) / max(1, len(ratings))

    return PersonaEvaluationResult(
        ratings=ratings,
        mean_resonance=round(mean_val, 2),
        simulated=True
    )
