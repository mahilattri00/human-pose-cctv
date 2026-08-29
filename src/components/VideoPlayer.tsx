import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Scan, 
  Eye, 
  EyeOff, 
  AlertOctagon,
  Sparkles,
  UploadCloud,
  CheckCircle2
} from 'lucide-react';
import { AnalyzerType, DemoCameraConfig, PersonTrack, UploadedVideoData } from '../types';
import { drawComputerVisionOverlay, drawSyntheticCCTVBackground } from '../utils/cvEngine';
import { DemoMovementAnalyzer, RealPoseMovementAnalyzer } from '../utils/movementAnalyzer';

interface VideoPlayerProps {
  cameraConfig: DemoCameraConfig;
  selectedCameraId: string;
  onSelectCamera: (cameraId: string) => void;
  uploadedVideos: UploadedVideoData[];
  selectedUploadedId: string | null;
  onSelectUploadedVideo: (id: string) => void;
  currentTime: number;
  setCurrentTime: (time: number) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  engineMode: AnalyzerType;
  tracks: PersonTrack[];
  setTracks: (tracks: PersonTrack[]) => void;
  onTriggerAlert: (track: PersonTrack, time: number) => void;
  onOpenUpload: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  cameraConfig,
  selectedCameraId,
  onSelectCamera,
  uploadedVideos,
  selectedUploadedId,
  onSelectUploadedVideo,
  currentTime,
  setCurrentTime,
  isPlaying,
  setIsPlaying,
  engineMode,
  tracks,
  setTracks,
  onTriggerAlert,
  onOpenUpload,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);

  const [overlayEnabled, setOverlayEnabled] = useState(true);
  const [showTrajectories, setShowTrajectories] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [activeAlertState, setActiveAlertState] = useState<{ active: boolean; personLabel?: string; message?: string }>({
    active: false,
  });

  const lastAlertTimeRef = useRef<number>(0);
  const analyzerRef = useRef(new DemoMovementAnalyzer());

  const duration = cameraConfig.duration || 45;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Find active uploaded video if selected
  const activeUploadedVideo = uploadedVideos.find((v) => v.id === selectedUploadedId);

  // Playback Loop & Frame Renderer
  const renderFrame = useCallback((timestamp: number) => {
    if (!canvasRef.current || !containerRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Adjust canvas resolution to match container
    const width = containerRef.current.clientWidth || 800;
    const height = Math.round(width * (9 / 16)) || 450;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    // 1. If we have a real video element with uploaded video, render video frame; otherwise synthetic CCTV background
    const video = videoRef.current;
    if (activeUploadedVideo && video && !video.paused && !video.ended) {
      try {
        ctx.drawImage(video, 0, 0, width, height);
      } catch {
        drawSyntheticCCTVBackground(ctx, width, height, currentTime, selectedCameraId === 'camera_02' ? 'perimeter' : 'corridor');
      }
    } else {
      drawSyntheticCCTVBackground(
        ctx,
        width,
        height,
        currentTime,
        selectedCameraId === 'camera_02' ? 'perimeter' : 'corridor'
      );
    }

    // 2. Process movement analysis via analyzer
    const analysis = analyzerRef.current.processTimestamp(currentTime, cameraConfig);
    setTracks(analysis.tracks);

    // 3. Handle Alert Triggering
    if (analysis.activeAlert) {
      setActiveAlertState({
        active: true,
        personLabel: analysis.tracks.find((t) => t.id === analysis.alertPersonId)?.label || 'PERSON 02',
        message: analysis.alertMessage || 'Rapid movement detected',
      });

      // Cooldown check (5 seconds)
      const now = Date.now();
      if (now - lastAlertTimeRef.current > 5000) {
        const rapidTrack = analysis.tracks.find((t) => t.movementState === 'RAPID') || analysis.tracks[0];
        if (rapidTrack) {
          onTriggerAlert(rapidTrack, currentTime);
          lastAlertTimeRef.current = now;
        }
      }
    } else {
      setActiveAlertState({ active: false });
    }

    // 4. Render Computer Vision Overlay if enabled
    if (overlayEnabled) {
      drawComputerVisionOverlay({
        ctx,
        width,
        height,
        tracks: analysis.tracks,
        cameraName: cameraConfig.name,
        timestampStr: formatTime(currentTime),
        engineMode,
        showTrajectories,
        activeAlert: analysis.activeAlert,
        alertMessage: analysis.alertMessage,
        fps: 30,
      });
    }
  }, [
    activeUploadedVideo,
    cameraConfig,
    currentTime,
    engineMode,
    onTriggerAlert,
    overlayEnabled,
    selectedCameraId,
    setTracks,
    showTrajectories,
  ]);

  // Main playback timer tick
  useEffect(() => {
    let lastTick = performance.now();

    const loop = (now: number) => {
      const delta = (now - lastTick) / 1000;
      lastTick = now;

      if (isPlaying) {
        setCurrentTime((prev) => {
          let next = prev + delta * playbackSpeed;
          if (next >= duration) {
            next = 0; // Loop back
          }
          return next;
        });
      }

      renderFrame(now);
      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, playbackSpeed, duration, renderFrame, setCurrentTime]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play().catch(() => {});
    }
  };

  const handleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Source Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-3xl bg-white/75 p-2.5 border border-black/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.03)] backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            id="btn-cam-01"
            type="button"
            onClick={() => onSelectCamera('camera_01')}
            className={`flex items-center gap-2 rounded-2xl px-3.5 py-1.5 text-xs font-semibold font-['JetBrains_Mono'] transition-all ${
              selectedCameraId === 'camera_01' && !selectedUploadedId
                ? 'bg-white text-cyan-800 border border-cyan-500/30 shadow-xs ring-1 ring-cyan-500/20'
                : 'text-[#636366] hover:text-[#1c1c1e] hover:bg-black/[0.03]'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-cyan-500"></span>
            <span>CCTV CAMERA 01 (Corridor)</span>
          </button>

          <button
            id="btn-cam-02"
            type="button"
            onClick={() => onSelectCamera('camera_02')}
            className={`flex items-center gap-2 rounded-2xl px-3.5 py-1.5 text-xs font-semibold font-['JetBrains_Mono'] transition-all ${
              selectedCameraId === 'camera_02' && !selectedUploadedId
                ? 'bg-white text-cyan-800 border border-cyan-500/30 shadow-xs ring-1 ring-cyan-500/20'
                : 'text-[#636366] hover:text-[#1c1c1e] hover:bg-black/[0.03]'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-cyan-500"></span>
            <span>CCTV CAMERA 02 (Perimeter)</span>
          </button>

          {uploadedVideos.map((up) => (
            <button
              id={`btn-uploaded-${up.id}`}
              key={up.id}
              type="button"
              onClick={() => onSelectUploadedVideo(up.id)}
              className={`flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-xs font-semibold font-['JetBrains_Mono'] transition-all ${
                selectedUploadedId === up.id
                  ? 'bg-white text-purple-800 border border-purple-500/30 shadow-xs ring-1 ring-purple-500/20'
                  : 'text-[#636366] hover:text-[#1c1c1e] hover:bg-black/[0.03]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-purple-600" />
              <span className="truncate max-w-[140px]">{up.name}</span>
            </button>
          ))}
        </div>

        <button
          id="btn-trigger-upload"
          type="button"
          onClick={onOpenUpload}
          className="flex items-center gap-1.5 rounded-2xl bg-white px-3 py-1.5 text-xs font-semibold text-[#1c1c1e] border border-black/[0.08] hover:bg-slate-50 shadow-xs transition-all"
        >
          <UploadCloud className="h-3.5 w-3.5 text-cyan-600" />
          <span>Upload CCTV Video</span>
        </button>
      </div>

      {/* Main Glass Video Viewport */}
      <div
        ref={containerRef}
        className="group relative overflow-hidden rounded-3xl bg-[#090d16] border border-black/[0.1] shadow-2xl shadow-slate-900/15 transition-all"
      >
        {/* Hidden video element for user uploaded videos */}
        {activeUploadedVideo && (
          <video
            ref={videoRef}
            src={activeUploadedVideo.url}
            className="hidden"
            playsInline
            muted={isMuted}
            onTimeUpdate={(e) => {
              setCurrentTime((e.target as HTMLVideoElement).currentTime);
            }}
          />
        )}

        {/* Primary High-Performance Render Canvas */}
        <canvas
          ref={canvasRef}
          className="block w-full h-auto aspect-video cursor-pointer select-none bg-black"
          onClick={togglePlay}
        />

        {/* Top-Right Overlay Toggles */}
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10 opacity-90 transition-opacity group-hover:opacity-100">
          <button
            id="btn-toggle-overlay"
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
            id="btn-toggle-trajectories"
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

        {/* Active Alert Toast Banner inside Video */}
        {activeAlertState.active && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 rounded-2xl bg-red-600/90 px-4 py-2.5 text-white shadow-xl shadow-red-500/30 border border-red-400/50 backdrop-blur-md animate-bounce">
            <AlertOctagon className="h-5 w-5 text-white animate-pulse" />
            <div>
              <div className="text-xs font-bold font-['Plus_Jakarta_Sans'] uppercase tracking-wider">
                ⚠ RAPID MOVEMENT DETECTED
              </div>
              <div className="text-[11px] font-medium font-['JetBrains_Mono'] text-red-100">
                {cameraConfig.name} • {activeAlertState.personLabel} • {formatTime(currentTime)}
              </div>
            </div>
          </div>
        )}

        {/* Custom Frosted Glass Control Bar */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent p-4 transition-opacity group-hover:opacity-100">
          {/* Progress Seek Scrubber */}
          <div className="mb-3 flex items-center gap-3">
            <span className="text-xs font-semibold text-cyan-400 font-['JetBrains_Mono'] min-w-[42px]">
              {formatTime(currentTime)}
            </span>
            <input
              id="slider-video-seek"
              type="range"
              min={0}
              max={duration}
              step={0.1}
              value={currentTime}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setCurrentTime(val);
                if (videoRef.current) {
                  videoRef.current.currentTime = val;
                }
              }}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-700/60 accent-cyan-400 hover:bg-slate-600 transition-all"
            />
            <span className="text-xs font-medium text-slate-400 font-['JetBrains_Mono'] min-w-[42px]">
              {formatTime(duration)}
            </span>
          </div>

          {/* Control Buttons Row */}
          <div className="flex items-center justify-between">
            {/* Play, Reset, Speed */}
            <div className="flex items-center gap-2">
              <button
                id="btn-play-pause"
                type="button"
                onClick={togglePlay}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30 transition-all shadow-sm"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-cyan-400" />}
              </button>

              <button
                id="btn-replay-video"
                type="button"
                onClick={() => {
                  setCurrentTime(0);
                  if (videoRef.current) videoRef.current.currentTime = 0;
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900/70 text-slate-400 border border-white/[0.08] hover:bg-slate-800 hover:text-white transition-all"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              {/* Speed dropdown */}
              <div className="flex items-center rounded-xl bg-slate-900/70 border border-white/[0.08] p-0.5 text-xs font-['JetBrains_Mono']">
                {[0.5, 1, 1.5, 2].map((spd) => (
                  <button
                    id={`btn-spd-${spd}`}
                    key={spd}
                    type="button"
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`rounded-lg px-2 py-1 transition-all ${
                      playbackSpeed === spd
                        ? 'bg-slate-700 text-cyan-300 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            {/* Right Controls: Audio & Fullscreen */}
            <div className="flex items-center gap-2">
              <button
                id="btn-player-fullscreen"
                type="button"
                onClick={handleFullscreen}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900/70 text-slate-400 border border-white/[0.08] hover:bg-slate-800 hover:text-white transition-all"
              >
                <Maximize className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
