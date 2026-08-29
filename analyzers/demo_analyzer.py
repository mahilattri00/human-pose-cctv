"""
HUMANSENSE AI — Demo Movement Analyzer
Deterministic event synchronization based on config/demo_events.json.
Runs seamlessly without requiring PyTorch or heavy ML models.
"""

import json
import os
from typing import Dict, List, Any
from .movement_analyzer import MovementAnalyzer

class DemoMovementAnalyzer(MovementAnalyzer):
    def __init__(self, config_path: str = "config/demo_events.json"):
        self.config_path = config_path
        self.config = self._load_config()

    def _load_config(self) -> Dict[str, Any]:
        if os.path.exists(self.config_path):
            with open(self.config_path, "r", encoding="utf-8") as f:
                return json.load(f)
        return {"cameras": {}}

    def analyze_frame(self, frame: Any, timestamp: float, camera_id: str) -> Dict[str, Any]:
        camera_data = self.config.get("cameras", {}).get(camera_id, {})
        events = camera_data.get("events", [])
        people = camera_data.get("people", [])

        active_event = None
        for evt in events:
            if evt["start"] <= timestamp < evt["end"]:
                active_event = evt
                break

        tracks = []
        is_rapid = False
        alert_msg = None

        if active_event and active_event.get("type") == "rapid_movement":
            is_rapid = True
            alert_msg = active_event.get("description", "Rapid movement detected")

        for p in people:
            target = active_event and active_event.get("personId") == p["id"]
            if target and active_event:
                m_state = "RAPID" if active_event["type"] == "rapid_movement" else active_event["type"].upper()
                score = active_event.get("movementScore", 90)
                vel = 4.8 if m_state == "RAPID" else 2.2
            else:
                m_state = "NORMAL"
                score = 24
                vel = 1.2

            tracks.append({
                "id": p["id"],
                "label": p["label"],
                "movement_state": m_state,
                "movement_score": score,
                "velocity_mps": vel,
                "alert": is_rapid and target
            })

        return {
            "camera_id": camera_id,
            "timestamp": timestamp,
            "tracks": tracks,
            "active_alert": is_rapid,
            "alert_message": alert_msg,
            "mode": "DEMO ANALYSIS"
        }

    def get_status(self) -> Dict[str, Any]:
        return {
            "mode": "DEMO ANALYSIS",
            "model_ready": True,
            "gpu_accelerated": False,
            "loaded_cameras": list(self.config.get("cameras", {}).keys())
        }
