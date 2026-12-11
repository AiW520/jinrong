"""Read-only provider authentication check. Never prints credentials or response bodies."""

import sys
from pathlib import Path

import httpx
from dotenv import dotenv_values


def main() -> int:
    config = dotenv_values(Path(__file__).resolve().parents[1] / ".env")
    key = config.get("MARKET_RADAR_LLM_API_KEY")
    base = config.get("MARKET_RADAR_LLM_BASE_URL", "") or ""
    model = config.get("MARKET_RADAR_LLM_MODEL")
    if not key or not base.startswith("https://"):
        print("Configure the LLM API key and HTTPS base URL in the root .env.")
        return 1
    try:
        response = httpx.get(
            base.rstrip("/") + "/models",
            headers={"Authorization": "Bearer " + key},
            timeout=20,
            follow_redirects=False,
        )
        print("Models endpoint HTTP status:", response.status_code)
        if response.status_code != 200:
            return 1
        payload = response.json()
        models = {
            entry["id"]
            for entry in payload.get("data", [])
            if isinstance(entry, dict) and isinstance(entry.get("id"), str)
        }
        print("Available model count:", len(models))
        if model:
            print("Configured model is listed:", model in models)
            return 0 if model in models else 1
        print("Authentication succeeded; the default model is not selected yet.")
        return 0
    except (httpx.HTTPError, ValueError, TypeError, AttributeError) as exc:
        print("Provider check failed:", type(exc).__name__)
        return 1


if __name__ == "__main__":
    sys.exit(main())
