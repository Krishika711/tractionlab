"""Unit tests for TractionLab AI Generation modules."""
import unittest
from generation.schemas import (
    AppIntakeExtracted,
    LandingPageContent,
    AdVariant,
    PersonaEvaluationResult,
)
from generation.llm_client import LLMClient, PROVIDER_MOCK
from generation.intake import is_safe_url, extract_app_profile
from generation.landing import generate_landing_page
from generation.advertisements import generate_ad_variants
from generation.community import generate_community_posts
from generation.personas import evaluate_with_personas


class TestGenerationModules(unittest.TestCase):
    def setUp(self):
        self.mock_client = LLMClient(provider=PROVIDER_MOCK)

    def test_ssrf_safety(self):
        """Verify that private IPs and localhost are safely rejected."""
        self.assertFalse(is_safe_url("http://localhost:8000"))
        self.assertFalse(is_safe_url("http://127.0.0.1:3000"))
        self.assertFalse(is_safe_url("http://192.168.1.1/admin"))
        self.assertFalse(is_safe_url("http://10.0.0.1"))
        self.assertFalse(is_safe_url("ftp://example.com"))
        # Public URL should pass
        self.assertTrue(is_safe_url("https://example.com/test"))

    def test_intake_extraction(self):
        """Verify app intake profile extraction."""
        result = extract_app_profile(
            description="DocuFlow AI is an autonomous invoice extractor for SMB bookkeepers.",
            client=self.mock_client
        )
        self.assertIsInstance(result, AppIntakeExtracted)
        self.assertTrue(len(result.name) > 0)
        self.assertTrue(len(result.features) >= 1)

    def test_landing_page_generation(self):
        """Verify landing page generation schema validation."""
        landing = generate_landing_page(
            name="DocuFlow AI",
            summary="Autonomous invoice reconciliation.",
            features=["OCR", "QuickBooks sync"],
            target_user="Bookkeepers",
            price=499.0,
            client=self.mock_client
        )
        self.assertIsInstance(landing, LandingPageContent)
        self.assertTrue(len(landing.benefits) >= 1)
        self.assertTrue(len(landing.features) >= 1)

    def test_ad_variants_generation(self):
        """Verify generation of exactly 3 distinct ad variants."""
        ads = generate_ad_variants(
            name="DocuFlow AI",
            summary="Autonomous invoice reconciliation.",
            target_user="Bookkeepers",
            client=self.mock_client
        )
        self.assertEqual(len(ads), 3)
        for ad in ads:
            self.assertIsInstance(ad, AdVariant)
            self.assertTrue(len(ad.headline) > 0)
            self.assertTrue(len(ad.cta) > 0)

    def test_community_posts_generation(self):
        """Verify generation of community posts."""
        posts = generate_community_posts(
            name="DocuFlow AI",
            summary="Autonomous invoice reconciliation.",
            landing_url="https://tractionlab.dev/l/app-strong-demand",
            client=self.mock_client
        )
        self.assertTrue(len(posts) >= 1)
        self.assertTrue(any(p.platform.lower() == "reddit" for p in posts))

    def test_persona_evaluations(self):
        """Verify persona evaluations with simulated ratings 1-10."""
        result = evaluate_with_personas(
            target_user="Accountants",
            ad_headline="Still matching receipts at 10 PM?",
            ad_copy="DocuFlow AI reconciles QuickBooks automatically.",
            client=self.mock_client
        )
        self.assertIsInstance(result, PersonaEvaluationResult)
        self.assertTrue(result.simulated)
        self.assertTrue(1.0 <= result.mean_resonance <= 10.0)
        self.assertTrue(len(result.ratings) >= 5)


if __name__ == "__main__":
    unittest.main()
