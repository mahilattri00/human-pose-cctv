# HUMANSENSE AI — Real-Time Human Movement Monitoring

**Exhibition / Selection Prototype (Demo V1)**

HumanSense AI is a computer-vision prototype designed to monitor human movement and provide real-time visual alerts for significant movement events across multiple subjects.

---

## 🌟 Key Features

1. **Dual Input Modes:**
   - **Mode A (Live Camera):** Real-time browser webcam streaming with dynamic optical flow and velocity analysis.
   - **Mode B (CCTV Video):** Predefined deterministic CCTV surveillance feeds (Camera 01 Corridor & Camera 02 Perimeter) with custom MP4/WEBM/MOV video upload support.

2. **Deterministic Demonstration Analysis:**
   - Synchronized timeline events powered by `config/demo_events.json`.
   - Distinguishes `STATIONARY`, `NORMAL`, `ACTIVE`, and `RAPID` movement states.
   - Visual telemetry: Velocity (m/s), Movement Score (0–100%), Confidence, and multi-target trajectory trails.

3. **Intelligent Alert Dispatcher:**
   - High-visibility rapid movement HUD alerts.
   - Automatic incident history logging with click-to-seek instant playback.
   - Server-side Telegram Bot alert notification ready (zero frontend token exposure).
   - Synthesized Web Audio API radar/sonar chimes.

4. **Presentation Mode:**
   - Clean, cinematic demonstration view specifically optimized for demo video recordings and exhibitions.

5. **Future AI Architecture:**
   - Abstract `MovementAnalyzer` interface prepared for YOLO-Pose / PyTorch / OpenCV model weights integration without rewriting UI code.

---

## 🚀 Quick Start (Full-Stack Web App)

```bash
# 1. Install dependencies
npm install

# 2. Run dev server (Bindings: port 3000)
npm run dev

# 3. Build for production
npm run build
npm start
```

---

## 🐍 Python CV Architecture Reference

For standalone Python execution with FastAPI / OpenCV:

```bash
# Install Python dependencies
pip install -r requirements.txt

# Run Python API server
python app.py
```

---

## ⚙️ Configuration (`config/demo_events.json`)

To customize video timestamps, person IDs, and alert thresholds:

```json
{
  "cameras": {
    "camera_01": {
      "events": [
        {
          "start": 14.0,
          "end": 19.5,
          "type": "rapid_movement",
          "personId": 2,
          "label": "Rapid Movement Detected",
          "description": "High-velocity sudden directional shift / running detected on Person 02."
        }
      ]
    }
  }
}
```

---

## 🔒 Telegram Integration

To receive alerts directly in Telegram, set the following environment variables:

```env
TELEGRAM_BOT_TOKEN="your_bot_token_here"
TELEGRAM_CHAT_ID="your_chat_id_here"
```
