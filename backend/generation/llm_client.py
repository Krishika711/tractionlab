"""LLM Provider wrapper supporting Gemini and Groq with fallback mock mode."""
import os
import json
import re
from typing import Dict, Any, Optional

# Provider constants
PROVIDER_GEMINI = "gemini"
PROVIDER_GROQ = "groq"
PROVIDER_MOCK = "mock"


class LLMClient:
    def __init__(
        self,
        provider: Optional[str] = None,
        api_key: Optional[str] = None,
        model: Optional[str] = None,
        timeout: int = 20,
    ):
        self.provider = (provider or os.getenv("LLM_PROVIDER", PROVIDER_GEMINI)).lower()
        self.api_key = api_key or (
            os.getenv("GEMINI_API_KEY") if self.provider == PROVIDER_GEMINI else os.getenv("GROQ_API_KEY")
        )
        self.model = model or os.getenv("DEFAULT_MODEL", "gemini-1.5-flash")
        self.timeout = timeout

    def generate_text(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        """Call the configured LLM provider or fallback to deterministic mock when offline."""
        if not self.api_key or self.provider == PROVIDER_MOCK:
            return self._mock_response(prompt)

        try:
            if self.provider == PROVIDER_GEMINI:
                return self._call_gemini(prompt, system_prompt)
            elif self.provider == PROVIDER_GROQ:
                return self._call_groq(prompt, system_prompt)
            else:
                return self._mock_response(prompt)
        except Exception as e:
            # Fallback gracefully to mock response if network or quota fails
            print(f"[LLMClient Warning] Call to {self.provider} failed: {e}. Falling back to mock generator.")
            return self._mock_response(prompt)

    def generate_json(self, prompt: str, system_prompt: Optional[str] = None) -> Dict[str, Any]:
        """Generate and parse structured JSON response."""
        raw_text = self.generate_text(prompt, system_prompt)
        # Extract json markdown if present
        match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", raw_text)
        json_str = match.group(1) if match else raw_text

        try:
            return json.loads(json_str)
        except json.JSONDecodeError as err:
            # Clean up potential leading/trailing artifacts
            cleaned = json_str.strip()
            return json.loads(cleaned)

    def _call_gemini(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        import urllib.request
        import urllib.error

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent?key={self.api_key}"
        parts = []
        if system_prompt:
            parts.append({"text": system_prompt})
        parts.append({"text": prompt})

        payload = {
            "contents": [{"parts": parts}],
            "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"}
        }

        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST"
        )

        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data["candidates"][0]["content"]["parts"][0]["text"]

    def _call_groq(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        import urllib.request
        import urllib.error

        url = "https://api.groq.com/openai/v1/chat/completions"
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": self.model or "llama-3.1-70b-versatile",
            "messages": messages,
            "temperature": 0.2,
            "response_format": {"type": "json_object"}
        }

        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.api_key}"
            },
            method="POST"
        )

        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data["choices"][0]["message"]["content"]

    def _mock_response(self, prompt: str) -> str:
        """Deterministic mock responses for offline/test environments."""
        prompt_lower = prompt.lower()
        if "simulate 10" in prompt_lower or "personarating" in prompt_lower or "customer personas" in prompt_lower:
            return json.dumps([
                {
                    "id": f"p-{i}",
                    "variant_id": "ad-variant-1",
                    "persona": f"Target Persona #{i}",
                    "persona_role": "Finance Specialist",
                    "rating": 7 + (i % 3),
                    "reason": "Clear time-saving value proposition and straightforward pricing."
                } for i in range(1, 11)
            ])
        elif "landingpagecontent" in prompt or "benefits" in prompt_lower:
            return json.dumps({
                "headline": "Autonomous Invoice Reconciliation Built for SMB Finance",
                "subheadline": "DocuFlow AI extracts, validates, and syncs receipts into QuickBooks with 99.8% precision.",
                "benefits": [
                  "Eliminate 15+ hours of weekly manual bookkeeping",
                  "Direct two-way sync with QuickBooks and Xero",
                  "Enterprise encryption with zero model-training retention",
                  "Real-time duplicate billing and anomaly flags"
                ],
                "features": [
                  {"title": "Multi-Format OCR", "description": "Extracts complex line items, handwriting, and foreign currencies."},
                  {"title": "Autonomous Matcher", "description": "Auto-reconciles bank statements against open invoices."},
                  {"title": "Audit Query Engine", "description": "Ask natural language questions across all fiscal documents."}
                ],
                "cta_text": "Join the Early Access Waitlist",
                "proposed_price": 499.0,
                "price_button_text": "Pre-Order at ₹499/mo (Product Launching Soon)"
            })
        elif "advertising copy variants" in prompt_lower or "angles required" in prompt_lower:
            return json.dumps([
                {
                    "id": "ad-variant-1",
                    "headline": "Still matching receipts by hand at 10 PM?",
                    "supporting_copy": "DocuFlow AI syncs directly to QuickBooks and Xero. Join 200+ accountants on our early waitlist.",
                    "cta": "Get Early Access",
                    "target_audience": "Busy SMB accountants and freelance bookkeepers",
                    "marketing_angle": "Pain relief & time liberation"
                },
                {
                    "id": "ad-variant-2",
                    "headline": "The AI Bookkeeper Missing From Your Tech Stack",
                    "supporting_copy": "Extract line items, verify tax splits, and audit discrepancies for ₹499/month.",
                    "cta": "Lock In Beta Pricing",
                    "target_audience": "Bootstrapped founders & tech agency CFOs",
                    "marketing_angle": "Cost efficiency & modern tooling"
                },
                {
                    "id": "ad-variant-3",
                    "headline": "Say Goodbye to Invoice Hallucinations",
                    "supporting_copy": "Built specifically for financial compliance: mathematical verification for every scanned receipt.",
                    "cta": "Explore DocuFlow",
                    "target_audience": "Risk-averse corporate controllers",
                    "marketing_angle": "Trust & enterprise security"
                }
            ])
        elif "communitypost" in prompt_lower or "reddit" in prompt_lower:
            return json.dumps([
                {
                    "id": "post-reddit",
                    "platform": "reddit",
                    "title": "r/Bookkeeping — How we automated month-end receipt reconciliation",
                    "body": "Hey everyone, wanted to share an experimental API we built to parse invoice PDFs directly into Xero. Testing demand before writing production backend: https://tractionlab.dev/l/app-strong-demand",
                    "tags": ["Bookkeeping", "Automation"]
                },
                {
                    "id": "post-linkedin",
                    "platform": "linkedin",
                    "body": "Reconciliation shouldn't be the most stressful part of month-end close. We're testing DocuFlow AI with early teams.",
                    "tags": ["Finance", "SaaS"]
                }
            ])
        else:
            return json.dumps({
                "name": "DocuFlow AI",
                "category": "Productivity & Finance",
                "summary": "Autonomous document extraction and invoice reconciliation API for SMB finance teams.",
                "target_user": "B2B finance managers, accounting firms, and freelance bookkeepers",
                "features": [
                    "Multi-format PDF & invoice OCR extraction",
                    "Automated reconciliation with QuickBooks & Xero",
                    "Natural language audit query engine"
                ],
                "proposed_price": 499.0,
                "reachable_audience": 5000
            })
