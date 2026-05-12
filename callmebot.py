"""CallMeBot WhatsApp notification helper.

If CALLMEBOT_ENABLED is "true" and CALLMEBOT_APIKEY is set, this module sends
WhatsApp messages to the shop owner. Otherwise it is a no-op (orders are still
saved). Designed to be invoked via FastAPI BackgroundTasks so the API responds
fast.
"""
from __future__ import annotations
import logging
import os
from urllib.parse import urlencode

import httpx

logger = logging.getLogger("callmebot")

CALLMEBOT_URL = "https://api.callmebot.com/whatsapp.php"


def is_enabled() -> bool:
    return os.environ.get("CALLMEBOT_ENABLED", "false").lower() == "true" and bool(
        os.environ.get("CALLMEBOT_APIKEY")
    )


async def send_whatsapp(message: str) -> dict:
    """Send a WhatsApp message via CallMeBot. Never raises — returns a status dict."""
    if not is_enabled():
        logger.info("CallMeBot disabled; skipping WhatsApp delivery.")
        return {"success": False, "skipped": True, "reason": "disabled"}

    phone = os.environ.get("CALLMEBOT_PHONE", "")
    apikey = os.environ.get("CALLMEBOT_APIKEY", "")
    if not phone or not apikey:
        return {"success": False, "skipped": True, "reason": "missing_env"}

    # CallMeBot has a 4096-char limit
    if len(message) > 4090:
        message = message[:4087] + "..."

    params = {"phone": phone, "text": message, "apikey": apikey}
    url = f"{CALLMEBOT_URL}?{urlencode(params)}"
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(url)
        logger.info(
            "CallMeBot response status=%s body=%s",
            resp.status_code,
            (resp.text or "")[:200],
        )
        return {"success": resp.status_code == 200, "status_code": resp.status_code}
    except httpx.RequestError as e:
        logger.error("CallMeBot request error: %s", e)
        return {"success": False, "error": str(e)}
    except Exception as e:  # noqa: BLE001
        logger.error("CallMeBot unexpected error: %s", e)
        return {"success": False, "error": str(e)}
