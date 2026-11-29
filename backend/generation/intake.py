"""Application intake extraction module with safe SSRF-protected URL fetching."""
import socket
import urllib.parse
import urllib.request
import re
from typing import Optional, Dict, Any
from .schemas import AppIntakeExtracted
from .llm_client import LLMClient
from .prompts import INTAKE_SYSTEM_PROMPT


def is_safe_url(url: str) -> bool:
    """Validate that the URL does not point to internal, private, or loopback network addresses."""
    try:
        parsed = urllib.parse.urlparse(url)
        if parsed.scheme not in ("http", "https"):
            return False

        hostname = (parsed.hostname or "").lower()
        if not hostname:
            return False

        # Block localhost variants and private domain patterns
        if hostname in ("localhost", "127.0.0.1", "::1", "0.0.0.0") or hostname.endswith(".local") or hostname.endswith(".internal"):
            return False

        # Check raw IP literals
        ip_match = re.match(r"^(\d+)\.(\d+)\.(\d+)\.(\d+)$", hostname)
        if ip_match:
            parts = [int(p) for p in ip_match.groups()]
            # 10.0.0.0/8
            if parts[0] == 10:
                return False
            # 127.0.0.0/8
            if parts[0] == 127:
                return False
            # 172.16.0.0/12
            if parts[0] == 172 and 16 <= parts[1] <= 31:
                return False
            # 192.168.0.0/16
            if parts[0] == 192 and parts[1] == 168:
                return False
            # 169.254.0.0/16
            if parts[0] == 169 and parts[1] == 254:
                return False

        # Attempt DNS resolution if network available; do not fail merely because DNS is offline in sandbox
        try:
            ip = socket.gethostbyname(hostname)
            parts = [int(p) for p in ip.split(".")]
            if parts[0] == 10 or parts[0] == 127 or (parts[0] == 172 and 16 <= parts[1] <= 31) or (parts[0] == 192 and parts[1] == 168) or (parts[0] == 169 and parts[1] == 254):
                return False
        except (socket.gaierror, socket.herror, OSError):
            # Sandbox or offline environment: pass through if hostname is non-private
            pass

        return True
    except Exception:
        return False


def fetch_safe_page_content(url: str, max_chars: int = 4000) -> str:
    """Safely fetch web page text with timeouts, size bounds, and SSRF prevention."""
    if not is_safe_url(url):
        return ""

    try:
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "TractionLab-DemandBot/1.0 (+https://tractionlab.internal)"}
        )
        with urllib.request.urlopen(req, timeout=5) as response:
            content_type = response.headers.get("Content-Type", "")
            if "text/html" not in content_type and "text/plain" not in content_type:
                return ""
            raw_html = response.read(200000).decode("utf-8", errors="ignore")
            # Strip tags and normalize whitespace
            text = re.sub(r"<[^>]+>", " ", raw_html)
            text = re.sub(r"\s+", " ", text).strip()
            return text[:max_chars]
    except Exception as e:
        print(f"[Intake fetch notice] Could not fetch {url}: {e}. Falling back to URL analysis.")
        return ""


def extract_app_profile(
    url: Optional[str] = None,
    description: Optional[str] = None,
    client: Optional[LLMClient] = None
) -> AppIntakeExtracted:
    """Extract structured application profile from URL or description."""
    llm = client or LLMClient()

    fetched_content = ""
    if url and is_safe_url(url):
        fetched_content = fetch_safe_page_content(url)

    prompt = f"""Extract an application profile.
Provided URL: {url or 'None'}
Fetched Web Content: {fetched_content or 'None'}
Founder Description / Pitch: {description or 'None'}

Remember to produce valid JSON adhering strictly to the schema."""

    result_dict = llm.generate_json(prompt, system_prompt=INTAKE_SYSTEM_PROMPT)

    if isinstance(result_dict, list) and len(result_dict) > 0:
        result_dict = result_dict[0]

    return AppIntakeExtracted.model_validate(result_dict)
