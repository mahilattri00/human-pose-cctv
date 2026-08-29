/**
 * HUMANSENSE AI — Real-Time Human Movement Monitoring
 * DEMO V1 — Exhibition / Selection Prototype
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { TelemetryCards } from './components/TelemetryCards';
import { VideoPlayer } from './components/VideoPlayer';
import { EventTimeline } from './components/EventTimeline';
import { MovementMonitor } from './components/MovementMonitor';
import { AlertHistory } from './components/AlertHistory';
import { WebcamHandler } from './components/WebcamHandler';
import { VideoUploadModal } from './components/VideoUploadModal';
import { SettingsModal } from './components/SettingsModal';
import { AboutModal } from './components/AboutModal';
import { PresentationMode } from './components/PresentationMode';

import { 
  InputMode, 
  AnalyzerType, 
  DemoCameraConfig, 
  PersonTrack, 
  AlertEvent, 
  SystemStatus, 
  MovementState, 
  UploadedVideoData 
} from './types';
import { playAlertSound } from './utils/sound';

// Initial fallback camera config matching config/demo_events.json
const DEFAULT_CAMERAS: Record<string, DemoCameraConfig> = {
  camera_01: {
    id: 'camera_01',
    name: 'CCTV CAMERA 01 — Main Hallway Corridor',
    location: 'Sector 4 - Ground Floor West',
    fps: 30,
    duration: 45,
    resolution: '1920x1080',
    peopleCount: 3,
    people: [
      {
        id: 1,
        label: 'PERSON 01',
        color: '#10b981',
        role: 'Pedestrian',
        initialPos: { x: 0.22, y: 0.35, w: 0.12, h: 0.45 },
      },
      {
        id: 2,
        label: 'PERSON 02',
        color: '#ef4444',
        role: 'Subject of Interest',
        initialPos: { x: 0.52, y: 0.30, w: 0.13, h: 0.48 },
      },
      {
        id: 3,
        label: 'PERSON 03',
        color: '#10b981',
        role: 'Pedestrian',
        initialPos: { x: 0.78, y: 0.38, w: 0.11, h: 0.42 },
      },
    ],
    events: [
      {
        id: 'evt-c1-01',
        start: 0.0,
        end: 8.0,
        type: 'normal',
        personId: 2,
        label: 'Normal Movement',
        description: 'Person 02 walking at regular pace (1.2 m/s). Baseline motion.',
        movementScore: 28,
        severity: 'safe',
      },
      {
        id: 'evt-c1-02',
        start: 8.0,
        end: 14.0,
        type: 'active',
        personId: 2,
        label: 'Active Movement',
        description: 'Person 02 accelerating pace, rapid posture adjustment (2.4 m/s).',
        movementScore: 62,
        severity: 'warning',
      },
      {
        id: 'evt-c1-03',
        start: 14.0,
        end: 19.5,
        type: 'rapid_movement',
        personId: 2,
        label: 'Rapid Movement Detected',
        description: 'High-velocity sudden directional shift / running detected on Person 02 (4.8 m/s).',
        movementScore: 94,
        severity: 'alert',
      },
      {
        id: 'evt-c1-04',
        start: 19.5,
        end: 45.0,
        type: 'normal',
        personId: 2,
        label: 'Normal Movement',
        description: 'Motion normalized. Subject returned to standard pedestrian velocity.',
        movementScore: 22,
        severity: 'safe',
      },
    ],
  },
  camera_02: {
    id: 'camera_02',
    name: 'CCTV CAMERA 02 — Perimeter Security Gate',
    location: 'North Gate Access Checkpoint',
    fps: 30,
    duration: 50,
    resolution: '1920x1080',
    peopleCount: 4,
    people: [
      {
        id: 1,
        label: 'PERSON 01',
        color: '#10b981',
        role: 'Security Personnel',
        initialPos: { x: 0.15, y: 0.40, w: 0.11, h: 0.44 },
      },
      {
        id: 2,
        label: 'PERSON 02',
        color: '#10b981',
        role: 'Staff',
        initialPos: { x: 0.38, y: 0.42, w: 0.10, h: 0.40 },
      },
      {
        id: 3,
        label: 'PERSON 03',
        color: '#10b981',
        role: 'Visitor',
        initialPos: { x: 0.60, y: 0.36, w: 0.12, h: 0.46 },
      },
      {
        id: 4,
        label: 'PERSON 04',
        color: '#ef4444',
        role: 'Subject of Interest',
        initialPos: { x: 0.82, y: 0.32, w: 0.13, h: 0.50 },
      },
    ],
    events: [
      {
        id: 'evt-c2-01',
        start: 0.0,
        end: 10.0,
        type: 'stationary',
        personId: 4,
        label: 'Stationary / Loitering',
        description: 'Person 04 stationary near perimeter threshold.',
        movementScore: 12,
        severity: 'safe',
      },
      {
        id: 'evt-c2-02',
        start: 10.0,
        end: 16.0,
        type: 'active',
        personId: 4,
        label: 'Active Movement',
        description: 'Person 04 sudden approach toward perimeter gate (2.8 m/s).',
        movementScore: 58,
        severity: 'warning',
      },
      {
        id: 'evt-c2-03',
        start: 16.0,
        end: 22.0,
        type: 'rapid_movement',
        personId: 4,
        label: 'Rapid Movement Detected',
        description: 'High-velocity surge / rapid crossing detected across security threshold (5.2 m/s).',
        movementScore: 96,
        severity: 'alert',
      },
      {
        id: 'evt-c2-04',
        start: 22.0,
        end: 50.0,
        type: 'normal',
        personId: 4,
        label: 'Normal Movement',
        description: 'Velocity stabilized. Movement restored to standard baseline.',
        movementScore: 25,
        severity: 'safe',
      },
    ],
  },
};

export default function App() {
  // Navigation & Modes
  const [inputMode, setInputMode] = useState<InputMode>('cctv');
  const [engineMode, setEngineMode] = useState<AnalyzerType>('demo');
  const [presentationMode, setPresentationMode] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // Cameras & Playback State
  const [cameras, setCameras] = useState<Record<string, DemoCameraConfig>>(DEFAULT_CAMERAS);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('camera_01');
  const [uploadedVideos, setUploadedVideos] = useState<UploadedVideoData[]>([]);
  const [selectedUploadedId, setSelectedUploadedId] = useState<string | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Telemetry & Alert History
  const [tracks, setTracks] = useState<PersonTrack[]>([]);
  const [alerts, setAlerts] = useState<AlertEvent[]>([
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
      message: 'Rapid movement detected (Corridor surge)',
      severity: 'alert',
    },
  ]);

  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    online: true,
    engineMode: 'DEMO ANALYSIS',
    fps: 30,
    activeCamera: 'CCTV CAMERA 01',
    peopleCount: 3,
    dominantMovement: 'NORMAL',
    telegramConfigured: false,
    audioEnabled: true,
    alertSensitivity: 'MEDIUM',
    alertCooldownSec: 5,
  });

  // Load server events & status
  useEffect(() => {
    fetch('/api/events')
      .then((res) => res.json())
      .then((data) => {
        if (data.cameras && Object.keys(data.cameras).length > 0) {
          setCameras(data.cameras);
        }
      })
      .catch((err) => console.log('Using local camera config fallback:', err));

    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => {
        if (data.telegramConfigured !== undefined) {
          setSystemStatus((prev) => ({
            ...prev,
            telegramConfigured: data.telegramConfigured,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const activeCameraConfig = cameras[selectedCameraId] || DEFAULT_CAMERAS.camera_01;

  // Dominant Movement calculation
  let dominantMovement: MovementState = 'NORMAL';
  if (tracks.some((t) => t.movementState === 'RAPID')) {
    dominantMovement = 'RAPID';
  } else if (tracks.some((t) => t.movementState === 'ACTIVE')) {
    dominantMovement = 'ACTIVE';
  } else if (tracks.length > 0 && tracks.every((t) => t.movementState === 'STATIONARY')) {
    dominantMovement = 'STATIONARY';
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Trigger Rapid Movement Alert
  const handleTriggerAlert = useCallback(
    (track: PersonTrack, time: number) => {
      // Play acoustic alert
      playAlertSound('rapid', audioEnabled);

      const newAlert: AlertEvent = {
        id: `alt-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        videoTimestamp: Number(time.toFixed(1)),
        cameraId: selectedCameraId,
        cameraName: activeCameraConfig.name,
        personId: track.id,
        personLabel: track.label,
        movementType: 'RAPID',
        movementScore: track.movementScore,
        velocityMps: track.velocityMps,
        confidence: engineMode === 'demo' ? 'Demo (Configured)' : '94.2% (YOLO-Pose)',
        message: 'Rapid movement detected',
        severity: 'alert',
      };

      setAlerts((prev) => [newAlert, ...prev.slice(0, 49)]);

      // Save alert to backend
      fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAlert),
      }).catch(() => {});
    },
    [activeCameraConfig.name, audioEnabled, engineMode, selectedCameraId]
  );

  // Jump to Timestamp from Alert History or Timeline
  const handleJumpToTime = (timestamp: number, cameraId?: string) => {
    if (cameraId && cameraId !== selectedCameraId) {
      setSelectedCameraId(cameraId);
      setSelectedUploadedId(null);
    }
    setCurrentTime(timestamp);
    setIsPlaying(true);
    playAlertSound('ping', audioEnabled);
  };

  // Uploaded Video Registration
  const handleUploadSuccess = (newVideo: UploadedVideoData) => {
    setUploadedVideos((prev) => [newVideo, ...prev]);
    setSelectedUploadedId(newVideo.id);
    setCurrentTime(0);
    setIsPlaying(true);
    setInputMode('cctv');
  };

  // Switch camera selection
  const handleSelectCamera = (camId: string) => {
    setSelectedCameraId(camId);
    setSelectedUploadedId(null);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleSelectUploaded = (id: string) => {
    setSelectedUploadedId(id);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  // Save Demo Events JSON
  const handleSaveDemoJson = async (jsonStr: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(jsonStr);
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (data.success) {
        if (parsed.cameras) setCameras(parsed.cameras);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return (
    <div className="min-h-screen bg-[#f2f2f7] text-[#1c1c1e] flex flex-col font-['Plus_Jakarta_Sans'] relative selection:bg-cyan-500/20 selection:text-cyan-900">
      {/* Soft Ambient Background Mesh */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-60">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-cyan-200/40 blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-indigo-200/25 blur-3xl" />
      </div>

      {/* 1. Header Navigation Bar */}
      <Header
        inputMode={inputMode}
        setInputMode={setInputMode}
        systemStatus={systemStatus}
        presentationMode={presentationMode}
        setPresentationMode={setPresentationMode}
        audioEnabled={audioEnabled}
        setAudioEnabled={setAudioEnabled}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenUpload={() => setIsUploadOpen(true)}
      />

      {/* 2. Main Container */}
      <main className="relative z-10 flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        {/* Top Metric Cards */}
        <TelemetryCards
          peopleCount={inputMode === 'webcam' ? 1 : activeCameraConfig.peopleCount || tracks.length || 3}
          dominantMovement={dominantMovement}
          systemStatus={{
            ...systemStatus,
            engineMode: engineMode === 'demo' ? 'DEMO ANALYSIS' : 'AI ANALYSIS (YOLO-Pose)',
          }}
          currentTimeStr={formatTime(currentTime)}
          durationStr={formatTime(activeCameraConfig.duration || 45)}
          cameraName={inputMode === 'webcam' ? 'LIVE WEBCAM' : activeCameraConfig.name}
          activeAlert={dominantMovement === 'RAPID'}
        />

        {/* Video & Main Viewport Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Main Player Viewport (8 Cols) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {inputMode === 'cctv' ? (
              <>
                <VideoPlayer
                  cameraConfig={activeCameraConfig}
                  selectedCameraId={selectedCameraId}
                  onSelectCamera={handleSelectCamera}
                  uploadedVideos={uploadedVideos}
                  selectedUploadedId={selectedUploadedId}
                  onSelectUploadedVideo={handleSelectUploaded}
                  currentTime={currentTime}
                  setCurrentTime={setCurrentTime}
                  isPlaying={isPlaying}
                  setIsPlaying={setIsPlaying}
                  engineMode={engineMode}
                  tracks={tracks}
                  setTracks={setTracks}
                  onTriggerAlert={handleTriggerAlert}
                  onOpenUpload={() => setIsUploadOpen(true)}
                />

                {/* Synchronized Event Timeline */}
                <EventTimeline
                  events={activeCameraConfig.events || []}
                  currentTime={currentTime}
                  duration={activeCameraConfig.duration || 45}
                  onSeek={(time) => {
                    setCurrentTime(time);
                    setIsPlaying(true);
                  }}
                />
              </>
            ) : (
              <WebcamHandler
                engineMode={engineMode}
                onTriggerAlert={handleTriggerAlert}
                audioEnabled={audioEnabled}
              />
            )}
          </div>

          {/* Right Column: Alert History Feed (4 Cols) */}
          <div className="lg:col-span-4 h-full">
            <AlertHistory
              alerts={alerts}
              onJumpToTime={handleJumpToTime}
              onClearAlerts={() => setAlerts([])}
            />
          </div>
        </div>

        {/* Multi-Person Movement Monitor Grid */}
        <div className="w-full">
          <MovementMonitor tracks={tracks} />
        </div>
      </main>

      {/* 3. Footer */}
      <footer className="relative z-10 w-full border-t border-black/[0.06] bg-white/60 backdrop-blur-xl py-4 text-center text-xs text-[#8e8e93] font-['JetBrains_Mono']">
        HUMANSENSE AI PROTOTYPE • Exhibition Demonstration V1 • Deterministic Movement Classification Engine
      </footer>

      {/* Presentation Mode Fullscreen Overlay */}
      {presentationMode && (
        <PresentationMode
          cameraConfig={activeCameraConfig}
          currentTime={currentTime}
          duration={activeCameraConfig.duration || 45}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying(!isPlaying)}
          onSeek={(t) => setCurrentTime(t)}
          tracks={tracks}
          dominantMovement={dominantMovement}
          onExit={() => setPresentationMode(false)}
          activeAlert={dominantMovement === 'RAPID'}
          videoComponent={
            <VideoPlayer
              cameraConfig={activeCameraConfig}
              selectedCameraId={selectedCameraId}
              onSelectCamera={handleSelectCamera}
              uploadedVideos={uploadedVideos}
              selectedUploadedId={selectedUploadedId}
              onSelectUploadedVideo={handleSelectUploaded}
              currentTime={currentTime}
              setCurrentTime={setCurrentTime}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              engineMode={engineMode}
              tracks={tracks}
              setTracks={setTracks}
              onTriggerAlert={handleTriggerAlert}
              onOpenUpload={() => setIsUploadOpen(true)}
            />
          }
        />
      )}

      {/* Video Upload Modal */}
      <VideoUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        engineMode={engineMode}
        setEngineMode={setEngineMode}
        systemStatus={systemStatus}
        setSystemStatus={setSystemStatus}
        demoJsonString={JSON.stringify({ cameras }, null, 2)}
        onSaveDemoJson={handleSaveDemoJson}
      />

      {/* About Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
    </div>
  );
}
