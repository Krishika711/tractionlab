"""Advertisement copy generation module."""
from typing import Optional, List
from .schemas import AdVariant
from .llm_client import LLMClient
from .prompts import AD_VARIANTS_PROMPT


def generate_ad_variants(
    name: str,
    summary: str,
    target_user: str,
    client: Optional[LLMClient] = None
) -> List[AdVariant]:
    """Generate 3 distinct advertisement copy variants (Pain relief, Cost efficiency, Trust/Accuracy)."""
    llm = client or LLMClient()
    prompt = AD_VARIANTS_PROMPT.format(
        name=name,
        summary=summary,
        target_user=target_user
    )

    data = llm.generate_json(prompt)
    if isinstance(data, dict):
        # In case the model returned a dict wrapping the list
        for key in ("variants", "ads", "data"):
            if key in data and isinstance(data[key], list):
                data = data[key]
                break
        if isinstance(data, dict):
            data = [data]

    return [AdVariant.model_validate(item) for item in data[:3]]
