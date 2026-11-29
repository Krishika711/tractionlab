"""Pydantic schemas and typed definitions for AI generation modules."""
from typing import List, Optional
from pydantic import BaseModel, Field


class AppIntakeExtracted(BaseModel):
    name: str = Field(description="Name of the software application")
    category: str = Field(description="High-level product category (e.g. Developer Tools, B2B SaaS, FinTech)")
    summary: str = Field(description="One to two sentence summary of what the application does")
    target_user: str = Field(description="Specific target audience and buyer persona")
    features: List[str] = Field(description="List of 3-5 core functional features")
    proposed_price: float = Field(default=499.0, description="Proposed monthly subscription price in INR")
    reachable_audience: int = Field(default=5000, description="Estimated reachable audience size")


class LandingPageFeature(BaseModel):
    title: str
    description: str


class LandingPageContent(BaseModel):
    headline: str
    subheadline: str
    benefits: List[str]
    features: List[LandingPageFeature]
    cta_text: str
    proposed_price: float
    price_button_text: str


class AdVariant(BaseModel):
    id: str
    headline: str
    supporting_copy: str
    cta: str
    target_audience: str
    marketing_angle: str


class CommunityPost(BaseModel):
    id: str
    platform: str
    title: Optional[str] = None
    body: str
    tags: List[str] = Field(default_factory=list)


class PersonaRating(BaseModel):
    id: str
    variant_id: str
    persona: str
    persona_role: str
    rating: int = Field(ge=1, le=10, description="Rating from 1 to 10")
    reason: str


class PersonaEvaluationResult(BaseModel):
    ratings: List[PersonaRating]
    mean_resonance: float
    simulated: bool = True
