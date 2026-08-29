import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json());

const CONFIG_PATH = path.join(process.cwd(), 'config', 'demo_events.json');

// In-memory alert log store with persistence fallback
let alertHistory: Array<{
  id: string;
  timestamp: string;
  videoTimestamp: number;
  cameraId: string;
  cameraName: string;
  personId: number;
  personLabel: string;
  movementType: string;
  movementScore: number;
  velocityMps: number;
  confidence: string;
  message: string;
  severity: string;
}> = [
  {
    id: 'alt-init-01',
    timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
    videoTimestamp: 14.5,
    cameraId: 'camera_01',
    cameraName: 'CCTV CAMERA 01',
    personId: 2,
    personLabel: 'PERSON 02',
    movementType: 'RAPID',
    movementScore: 94,
    velocityMps: 4.8,
    confidence: 'Demo (Configured)',
    message: 'Rapid movement detected (Hallway corridor acceleration)',
    severity: 'alert',
  },
];

// Helper to load demo events config
function loadDemoEventsConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const data = fs.readFileSync(CONFIG_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading demo_events.json:', err);
  }
  return { cameras: {} };
}

// 1. Health & Status
app.get('/api/status', (req, res) => {
  const telegramConfigured = !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
  res.json({
    status: 'online',
    version: '1.0.0-demo',
    project: 'HUMANSENSE AI',
    engineMode: 'DEMO ANALYSIS',
    telegramConfigured,
    aiModelReady: false,
    cvBackend: 'DemoMovementAnalyzer + Prepared YOLO-Pose Architecture',
  });
});

// 2. Demo Events Configuration
app.get('/api/events', (req, res) => {
  const config = loadDemoEventsConfig();
  res.json(config);
});

app.post('/api/events', (req, res) => {
  try {
    const newConfig = req.body;
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(newConfig, null, 2), 'utf-8');
    res.json({ success: true, message: 'Configuration saved successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to write demo_events.json' });
  }
});

// 3. Videos Listing
app.get('/api/videos', (req, res) => {
  res.json([
    {
      id: 'camera_01',
      name: 'CCTV CAMERA 01',
      description: 'Main Hallway Corridor — Rapid Acceleration Scenario',
      duration: 45,
      type: 'demo_synthetic',
      resolution: '1920x1080',
    },
    {
      id: 'camera_02',
      name: 'CCTV CAMERA 02',
      description: 'Perimeter Security Gate — Threshold Surge Scenario',
      duration: 50,
      type: 'demo_synthetic',
      resolution: '1920x1080',
    },
  ]);
});

// 4. Alert History
app.get('/api/alerts', (req, res) => {
  res.json(alertHistory);
});

app.post('/api/alerts', (req, res) => {
  const alert = req.body;
  if (!alert.id) {
    alert.id = `alt-${Date.now()}`;
  }
  if (!alert.timestamp) {
    alert.timestamp = new Date().toLocaleTimeString();
  }
  // Prevent duplicate spam
  const lastAlert = alertHistory[0];
  if (
    lastAlert &&
    lastAlert.cameraId === alert.cameraId &&
    lastAlert.personId === alert.personId &&
    Math.abs((alert.videoTimestamp || 0) - (lastAlert.videoTimestamp || 0)) < 2
  ) {
    return res.json({ success: true, duplicateIgnored: true });
  }

  alertHistory.unshift(alert);
  if (alertHistory.length > 50) {
    alertHistory = alertHistory.slice(0, 50);
  }
  res.json({ success: true, alert });
});

// 5. Telegram Integration Dispatcher (Server-side only, no token leak)
app.post('/api/telegram/test', async (req, res) => {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return res.json({
      configured: false,
      message: 'Telegram is not configured. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in environment.',
    });
  }

  const text = req.body.message || `🚨 *HUMANSENSE AI DEMO ALERT*\n\nCamera: CCTV CAMERA 01\nEvent: RAPID MOVEMENT DETECTED\nPerson: PERSON 02\nConfidence: Demo Prototype\nStatus: Verified`;

  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
      }),
    });
    const result = await response.json();
    if (result.ok) {
      res.json({ configured: true, success: true, message: 'Telegram alert dispatched successfully' });
    } else {
      res.json({ configured: true, success: false, error: result.description });
    }
  } catch (err: unknown) {
    res.status(500).json({ error: (err as Error).message || 'Failed to dispatch Telegram message' });
  }
});

// 6. Movement Analysis API Stub
app.post('/api/analyze', (req, res) => {
  const { cameraId, timestamp } = req.body;
  const config = loadDemoEventsConfig();
  const cam = config.cameras?.[cameraId];

  if (!cam) {
    return res.json({
      tracks: [],
      dominantMovement: 'NORMAL',
      activeAlert: false,
    });
  }

  const events = cam.events || [];
  const activeEvent = events.find((evt: { start: number; end: number }) => timestamp >= evt.start && timestamp < evt.end);

  res.json({
    cameraId,
    timestamp,
    activeEvent: activeEvent || null,
    status: 'analyzed',
  });
});

// Start Server with Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HUMANSENSE AI Full-Stack Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
