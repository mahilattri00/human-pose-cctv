"""
HUMANSENSE AI — Python Backend Application Reference (FastAPI)
Exposes REST endpoints for video playback synchronization, demo analysis, and Telegram alerts.
"""

from fastapi import FastAPI, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn
import json
import os
from analyzers.demo_analyzer import DemoMovementAnalyzer
from services.telegram_service import TelegramService

app = FastAPI(
    title="HUMANSENSE AI Movement Monitoring API",
    description="Real-Time Human Movement Classification and Alert Dispatcher",
    version="1.0.0-demo"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

analyzer = DemoMovementAnalyzer()
telegram = TelegramService()

class AnalyzeRequest(BaseModel):
    camera_id: str
    timestamp: float

class TelegramTestRequest(BaseModel):
    message: str = "HUMANSENSE AI Verification Ping"

@app.get("/api/status")
def get_status():
    return {
        "status": "online",
        "project": "HUMANSENSE AI",
        "version": "1.0.0-demo",
        "engine_mode": "DEMO ANALYSIS",
        "telegram_configured": telegram.is_configured,
        "analyzer_status": analyzer.get_status()
    }

@app.get("/api/events")
def get_events():
    return analyzer.config

@app.post("/api/analyze")
def analyze_frame_timestamp(req: AnalyzeRequest):
    return analyzer.analyze_frame(None, req.timestamp, req.camera_id)

@app.post("/api/telegram/test")
def test_telegram(req: TelegramTestRequest):
    return telegram.send_alert("Demo Channel", "System Test", req.message)

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
