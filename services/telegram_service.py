"""
HUMANSENSE AI — Telegram Notification Service
Sends automated security and rapid movement alerts to designated Telegram chat.
"""

import os
import requests
from typing import Optional, Dict, Any

class TelegramService:
    def __init__(self):
        self.bot_token = os.getenv("TELEGRAM_BOT_TOKEN")
        self.chat_id = os.getenv("TELEGRAM_CHAT_ID")

    @property
    def is_configured(self) -> bool:
        return bool(self.bot_token and self.chat_id)

    def send_alert(self, camera_name: str, person_label: str, message: str, confidence: str = "Demo") -> Dict[str, Any]:
        if not self.is_configured:
            return {"success": False, "reason": "Telegram credentials not configured"}

        text = (
            f"🚨 *HUMANSENSE AI — RAPID MOVEMENT ALERT*\n\n"
            f"📹 *Camera:* {camera_name}\n"
            f"👤 *Target:* {person_label}\n"
            f"⚠️ *Event:* {message}\n"
            f"📊 *Confidence:* {confidence}\n"
            f"🕒 *Timestamp:* Verified"
        )

        try:
            url = f"https://api.telegram.org/bot{self.bot_token}/sendMessage"
            res = requests.post(url, json={"chat_id": self.chat_id, "text": text, "parse_mode": "Markdown"}, timeout=5)
            data = res.json()
            return {"success": data.get("ok", False), "response": data}
        except Exception as e:
            return {"success": False, "error": str(e)}
