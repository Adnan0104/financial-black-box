"""Provider abstraction for OpenAI-compatible LLM APIs using standard library urllib."""

import json
import os
import re
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


def _load_env_file() -> None:
    """Safely load .env from backend or root directory if not already in os.environ."""
    candidates = [
        Path(__file__).resolve().parent.parent.parent.parent / ".env",
        Path(__file__).resolve().parent.parent.parent.parent.parent / ".env",
    ]
    for env_path in candidates:
        if env_path.exists() and env_path.is_file():
            try:
                with open(env_path, "r", encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if line and not line.startswith("#") and "=" in line:
                            key, val = line.split("=", 1)
                            key = key.strip()
                            val = val.strip().strip('"').strip("'")
                            if key and key not in os.environ:
                                os.environ[key] = val
            except Exception:
                pass


_load_env_file()


class LLMConfig:
    @staticmethod
    def get_api_key() -> Optional[str]:
        _load_env_file()
        return os.getenv("LLM_API_KEY") or os.getenv("OPENAI_API_KEY") or os.getenv("GEMINI_API_KEY")

    @staticmethod
    def is_configured() -> bool:
        return bool(LLMConfig.get_api_key())

    @staticmethod
    def get_provider_name() -> str:
        _load_env_file()
        explicit = os.getenv("LLM_PROVIDER")
        if explicit:
            return explicit
        if os.getenv("GEMINI_API_KEY") and not os.getenv("LLM_API_KEY"):
            return "Gemini"
        return "OpenAI Compatible"

    @staticmethod
    def get_base_url() -> str:
        _load_env_file()
        base_url = os.getenv("LLM_BASE_URL")
        if base_url:
            return base_url.rstrip("/")
        provider = (os.getenv("LLM_PROVIDER") or "").strip().lower()
        if provider in {"xai", "grok"}:
            return "https://api.x.ai/v1"
        if os.getenv("GEMINI_API_KEY") and not os.getenv("LLM_API_KEY"):
            return "https://generativelanguage.googleapis.com/v1beta/openai"
        return "https://api.openai.com/v1"

    @staticmethod
    def get_model() -> str:
        _load_env_file()
        if os.getenv("LLM_MODEL"):
            return os.getenv("LLM_MODEL") or ""
        provider = (os.getenv("LLM_PROVIDER") or "").strip().lower()
        if provider in {"xai", "grok"}:
            return "grok-3"
        if os.getenv("GEMINI_API_KEY") and not os.getenv("LLM_API_KEY"):
            return "gemini-2.0-flash"
        return "gpt-4o-mini"


def parse_structured_sections(text: str) -> Tuple[List[str], List[str], List[str]]:
    """Extract confirmed facts, likely hypotheses, and recommended checks from markdown."""
    confirmed_facts: List[str] = []
    likely_hypotheses: List[str] = []
    recommended_checks: List[str] = []

    sections = re.split(r"###\s+", text)
    for section in sections:
        lines = [line.strip() for line in section.strip().split("\n") if line.strip()]
        if not lines:
            continue
        header = lines[0].lower()
        content_items = [
            re.sub(r"^[-*•\d.]+\s*", "", line)
            for line in lines[1:]
            if line.startswith(("-", "*", "•")) or re.match(r"^\d+\.", line)
        ]
        if "confirmed" in header or "fact" in header:
            confirmed_facts.extend(content_items)
        elif "hypothes" in header or "explanation" in header:
            likely_hypotheses.extend(content_items)
        elif "action" in header or "recommend" in header or "check" in header:
            recommended_checks.extend(content_items)

    return confirmed_facts, likely_hypotheses, recommended_checks


def generate_llm_response(
    system_prompt: str,
    user_prompt: str,
    chat_history: Optional[List[Dict[str, str]]] = None,
) -> Dict[str, Any]:
    """Execute LLM chat completion with strict error handling and offline graceful degradation."""
    api_key = LLMConfig.get_api_key()
    base_url = LLMConfig.get_base_url()
    model = LLMConfig.get_model()
    provider_name = LLMConfig.get_provider_name()

    if not api_key:
        return {
            "status": "unconfigured",
            "provider": "Offline (No API Key)",
            "model": "none",
            "answer": (
                "AI Investigation Copilot is in offline mode because no LLM API key is configured. "
                "Set `LLM_API_KEY` plus optional `LLM_PROVIDER`, `LLM_MODEL`, and `LLM_BASE_URL` on the backend to enable live interpretation.\n\n"
                "The Confirmed Facts, Likely Hypotheses, and Recommended Actions below are produced by the deterministic investigation engine, not by a language model."
            ),
            "confirmed_facts": [],
            "likely_hypotheses": [],
            "recommended_checks": [],
        }

    # Construct standard OpenAI-compatible messages array
    messages = [{"role": "system", "content": system_prompt}]
    if chat_history:
        for msg in chat_history[-6:]:  # Keep recent history
            role = msg.get("role", "user")
            content = msg.get("content", "")
            if role in ("user", "assistant") and content:
                messages.append({"role": role, "content": content})

    messages.append({"role": "user", "content": user_prompt})

    payload = {
        "model": model,
        "messages": messages,
        "temperature": 0.2,  # Low temperature for analytical accuracy and determinism
        "max_tokens": 1000,
    }

    req_url = f"{base_url}/chat/completions"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}",
    }

    try:
        req_data = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(req_url, data=req_data, headers=headers, method="POST")
        with urllib.request.urlopen(req, timeout=30) as resp:
            resp_body = resp.read().decode("utf-8")
            data = json.loads(resp_body)
            choice = data.get("choices", [{}])[0]
            answer = choice.get("message", {}).get("content", "").strip()

            facts, hypotheses, checks = parse_structured_sections(answer)

            return {
                "status": "ok",
                "provider": provider_name,
                "model": model,
                "answer": answer,
                "confirmed_facts": facts,
                "likely_hypotheses": hypotheses,
                "recommended_checks": checks,
            }
    except urllib.error.HTTPError as e:
        return {
            "status": "error",
            "provider": provider_name,
            "model": model,
            "answer": (
                f"AI provider request failed (HTTP {e.code}). "
                "Check LLM_BASE_URL, LLM_MODEL, and that the API key is valid. "
                "No provider error payload is returned to the client."
            ),
            "confirmed_facts": [],
            "likely_hypotheses": [],
            "recommended_checks": [],
        }
    except Exception:
        return {
            "status": "error",
            "provider": provider_name,
            "model": model,
            "answer": "Failed to communicate with the AI provider. The investigation engine output below remains authoritative.",
            "confirmed_facts": [],
            "likely_hypotheses": [],
            "recommended_checks": [],
        }
