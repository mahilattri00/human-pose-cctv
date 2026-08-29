export type MovementState = 'STATIONARY' | 'NORMAL' | 'ACTIVE' | 'RAPID';

export type InputMode = 'cctv' | 'webcam';

export type AnalyzerType = 'demo' | 'real_ai';

export interface BoundingBox {
  x: number; // 0 to 1 normalized
  y: number; // 0 to 1 normalized
  w: number; // 0 to 1 normalized
  h: number; // 0 to 1 normalized
}

export interface TrajectoryPoint {
  x: number;
  y: number;
  time: number;
}

export interface PersonTrack {
  id: number;
  label: string;
  role?: string;
  bbox: BoundingBox;
  movementState: MovementState;
  movementScore: number; // 0 to 100
  velocityMps: number; // calculated speed in meters/second
  confidence: number; // 0 to 1
  trajectory: TrajectoryPoint[];
  alertState: boolean;
  color: string;
  lastUpdated: number;
}

export interface DemoEvent {
  id: string;
  start: number;
  end: number;
  type: 'stationary' | 'normal' | 'active' | 'rapid_movement';
  personId: number;
  label: string;
  description: string;
  movementScore: number;
  severity: 'safe' | 'warning' | 'alert';
}

export interface DemoCameraConfig {
  id: string;
  name: string;
  location: string;
  fps: number;
  duration: number;
  resolution: string;
  peopleCount: number;
  people: {
    id: number;
    label: string;
    color: string;
    role?: string;
    initialPos: BoundingBox;
  }[];
  events: DemoEvent[];
  videoUrl?: string;
}

export interface AlertEvent {
  id: string;
  timestamp: string;
  videoTimestamp: number;
  cameraId: string;
  cameraName: string;
  personId: number;
  personLabel: string;
  movementType: MovementState;
  movementScore: number;
  velocityMps: number;
  confidence: string; // e.g. "Demo (Configured)" or "92.4% (YOLO-Pose)"
  message: string;
  severity: 'warning' | 'alert';
  acknowledged?: boolean;
}

export interface SystemStatus {
  online: boolean;
  engineMode: 'DEMO ANALYSIS' | 'AI ANALYSIS (YOLO-Pose)';
  fps: number;
  activeCamera: string;
  peopleCount: number;
  dominantMovement: MovementState;
  telegramConfigured: boolean;
  audioEnabled: boolean;
  alertSensitivity: 'LOW' | 'MEDIUM' | 'HIGH';
  alertCooldownSec: number;
}

export interface UploadedVideoData {
  id: string;
  name: string;
  url: string;
  file: File;
  duration: number;
  resolution: string;
  sizeMb: number;
  createdAt: number;
}
