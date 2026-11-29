"""Community post generator module for Reddit, LinkedIn, X, and Indie Hackers."""
from typing import Optional, List
from .schemas import CommunityPost
from .llm_client import LLMClient
from .prompts import COMMUNITY_POSTS_PROMPT


def generate_community_posts(
    name: str,
    summary: str,
    landing_url: str,
    client: Optional[LLMClient] = None
) -> List[CommunityPost]:
    """Generate ready-to-paste promotional posts for founder manual review and posting."""
    llm = client or LLMClient()
    prompt = COMMUNITY_POSTS_PROMPT.format(
        name=name,
        summary=summary,
        landing_url=landing_url
    )

    data = llm.generate_json(prompt)
    if isinstance(data, dict):
        for key in ("posts", "community_posts", "data"):
            if key in data and isinstance(data[key], list):
                data = data[key]
                break
        if isinstance(data, dict):
            data = [data]

    return [CommunityPost.model_validate(item) for item in data]
