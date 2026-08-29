import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, CameraOff, AlertTriangle, RefreshCw, Eye, EyeOff, Scan, ShieldCheck, Zap } from 'lucide-react';
import { PersonTrack, MovementState, AnalyzerType } from '../types';
import { OpticalMovementAnalyzer } from '../utils/movementAnalyzer';
import { drawComputerVisionOverlay } from '../utils/cvEngine';

interface WebcamHandlerProps {
  engineMode: AnalyzerType;
  onTriggerAlert: (track: PersonTrack, time: number) => void;
  audioEnabled: boolean;
}

export const WebcamHandler: React.FC<WebcamHandlerProps> = ({
  engineMode,
  onTriggerAlert,
  audioEnabled,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [overlayEnabled, setOverlayEnabled] = useState(true);
  const [showTrajectories, setShowTrajectories] = useState(true);

  const [liveTracks, setLiveTracks] = useState<PersonTrack[]>([]);
  const [dominantMovement, setDominantMovement] = useState<MovementState>('STATIONARY');
  const [activeAlert, setActiveAlert] = useState(false);

  const opticalAnalyzerRef = useRef(new OpticalMovementAnalyzer());
  const lastAlertTimeRef = useRef<number>(0);

  // Request & Mount Webcam Stream
  const startCamera = async () => {
    setErrorMessage(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Webcam API is not supported in this browser environment.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setHasPermission(true);
        setIsStreaming(true);
      }
    } catch (err: unknown) {
      console.error('Webcam access error:', err);
      setHasPermission(false);
      const errName = (err as Error).name;
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setErrorMessage('Camera access permission was denied. Please allow camera access in your browser settings.');
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setErrorMessage('No camera device detected. Please connect a webcam.');
      } else {
        setErrorMessage((err as Error).message || 'Unable to access camera feed.');
      }
    }
  };

  // Stop Webcam Stream
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // Frame Processing Loop
  const processFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !containerRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = containerRef.current.clientWidth || 800;
    const height = Math.round(width * (9 / 16)) || 450;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    if (video.readyState >= 2) {
      // 1. Draw live camera video frame
      ctx.save();
      // Mirror webcam for natural UX
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, width, height);
      ctx.restore();

      // 2. Run real-time optical motion analysis
      const analysis = opticalAnalyzerRef.current.analyzeLiveFrame(video);
      setLiveTracks(analysis.tracks);
      setDominantMovement(analysis.dominantMovement);
      setActiveAlert(analysis.activeAlert);

      // Handle rapid movement alert trigger
      if (analysis.activeAlert) {
        const now = Date.now();
        if (now - lastAlertTimeRef.current > 5000) {
          const track = analysis.tracks[0];
          if (track) {
            onTriggerAlert(track, 0);
            lastAlertTimeRef.current = now;
          }
        }
      }

      // 3. Render Computer Vision Overlays
      if (overlayEnabled) {
        drawComputerVisionOverlay({
          ctx,
          width,
          height,
          tracks: analysis.tracks,
          cameraName: 'LIVE WEBCAM SENSOR',
          timestampStr: new Date().toLocaleTimeString(),
          engineMode,
          showTrajectories,
          activeAlert: analysis.activeAlert,
          alertMessage: analysis.alertMessage,
          fps: 30,
        });
      }
    }

    animFrameRef.current = requestAnimationFrame(processFrame);
  }, [engineMode, onTriggerAlert, overlayEnabled, showTrajectories]);

  useEffect(() => {
    if (isStreaming) {
      animFrameRef.current = requestAnimationFrame(processFrame);
    }
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isStreaming, processFrame]);

  return (
    <div className="flex flex-col gap-3">
      {/* Live Stream Viewport */}
      <div
        ref={containerRef}
        className="group relative overflow-hidden rounded-3xl bg-[#090d16] border border-black/[0.1] shadow-2xl shadow-slate-900/15 transition-all"
      >
        <video
          ref={videoRef}
          playsInline
          muted
          className="hidden"
          onLoadedMetadata={() => setIsStreaming(true)}
        />

        {/* Real-time Render Canvas */}
        <canvas
          ref={canvasRef}
          className="block w-full h-auto aspect-video select-none bg-black"
        />

        {/* Permission Denied / Error State */}
        {hasPermission === false && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/95 p-6 text-center backdrop-blur-md">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 border border-red-200 mb-4 shadow-sm">
              <CameraOff className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold text-[#1c1c1e] font-['Plus_Jakarta_Sans']">
              Webcam Access Required
            </h3>
            <p className="mt-1.5 max-w-md text-xs text-[#636366]">
              {errorMessage || 'Please enable camera permission in your browser to analyze live human movement.'}
            </p>
            <button
              id="btn-retry-webcam"
              type="button"
              onClick={startCamera}
              className="mt-5 flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-cyan-700 transition-all"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Permission</span>
            </button>
          </div>
        )}

        {/* Controls Overlay */}
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          <button
            id="btn-webcam-overlay"
            type="button"
            onClick={() => setOverlayEnabled(!overlayEnabled)}
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-['JetBrains_Mono'] border transition-all ${
              overlayEnabled
                ? 'bg-slate-900/85 border-cyan-500/40 text-cyan-300'
                : 'bg-slate-900/85 border-slate-700 text-slate-400'
            }`}
          >
            {overlayEnabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>Overlay {overlayEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            id="btn-webcam-trails"
            type="button"
            onClick={() => setShowTrajectories(!showTrajectories)}
            className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-['JetBrains_Mono'] border transition-all ${
              showTrajectories
                ? 'bg-slate-900/85 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-900/85 border-slate-700 text-slate-400'
            }`}
          >
            <Scan className="h-3.5 w-3.5" />
            <span>Trails</span>
          </button>
        </div>

        {/* Live Status Pill at Bottom */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl bg-slate-950/85 px-4 py-2.5 border border-white/[0.12] backdrop-blur-xl shadow-lg">
          <div className="flex items-center gap-3">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-white font-['JetBrains_Mono']">
              LIVE OPTICAL FLOW SENSOR
            </span>
            <span className="hidden sm:inline-block text-[11px] text-slate-400 font-['JetBrains_Mono']">
              • Wave or move rapidly to test alert trigger
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-['JetBrains_Mono']">Motion Score:</span>
            <span className="text-xs font-bold text-cyan-400 font-['JetBrains_Mono']">
              {liveTracks[0]?.movementScore || 0}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
