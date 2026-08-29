import React, { useEffect } from 'react';
import { Minimize2, Shield, AlertTriangle, Users, Activity, Radio, Play, Pause } from 'lucide-react';
import { DemoCameraConfig, PersonTrack, MovementState, DemoEvent } from '../types';
import { EventTimeline } from './EventTimeline';

interface PresentationModeProps {
  cameraConfig: DemoCameraConfig;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  tracks: PersonTrack[];
  dominantMovement: MovementState;
  onExit: () => void;
  activeAlert: boolean;
  videoComponent: React.ReactNode;
}

export const PresentationMode: React.FC<PresentationModeProps> = ({
  cameraConfig,
  currentTime,
  duration,
  isPlaying,
  onTogglePlay,
  onSeek,
  tracks,
  dominantMovement,
  onExit,
  activeAlert,
  videoComponent,
}) => {
  // ESC key to exit presentation mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onExit]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#f2f2f7]/95 text-[#1c1c1e] p-4 sm:p-6 overflow-y-auto animate-fade-in backdrop-blur-2xl">
      {/* Top Presentation Bar */}
      <div className="flex items-center justify-between border-b border-black/[0.08] pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-700 border border-cyan-500/30 shadow-xs">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold font-['Plus_Jakarta_Sans'] tracking-tight text-[#1c1c1e]">
                HUMANSENSE AI
              </h1>
              <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-700 font-['JetBrains_Mono'] border border-cyan-500/25">
                PRESENTATION DEMO
              </span>
            </div>
            <p className="text-xs text-[#8e8e93] font-['JetBrains_Mono']">
              {cameraConfig.name} • {formatTime(currentTime)} / {formatTime(duration)}
            </p>
          </div>
        </div>

        {/* Exit Presentation */}
        <button
          id="btn-exit-presentation"
          type="button"
          onClick={onExit}
          className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2 text-xs font-semibold text-[#1c1c1e] border border-black/[0.08] hover:bg-slate-50 transition-all shadow-xs"
        >
          <Minimize2 className="h-4 w-4 text-cyan-600" />
          <span>Exit Presentation (Esc)</span>
        </button>
      </div>

      {/* Main Presentation Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 items-start">
        {/* Large Video Area (3 Cols) */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          <div className="w-full">
            {videoComponent}
          </div>

          {/* Clean timeline bar */}
          <EventTimeline
            events={cameraConfig.events}
            currentTime={currentTime}
            duration={duration}
            onSeek={onSeek}
          />
        </div>

        {/* High-Impact Right Telemetry Panel (1 Col) */}
        <div className="flex flex-col gap-3">
          {/* Active Alert Banner */}
          {dominantMovement === 'RAPID' ? (
            <div className="rounded-3xl bg-red-600 p-4 border border-red-500 shadow-xl shadow-red-500/20 text-white animate-pulse">
              <div className="flex items-center gap-2 font-bold text-sm font-['Plus_Jakarta_Sans']">
                <AlertTriangle className="h-5 w-5" />
                <span>RAPID MOVEMENT ACTIVE</span>
              </div>
              <p className="mt-1 text-xs text-red-100 font-['JetBrains_Mono']">
                High kinetic velocity alert triggered on {tracks.find(t => t.movementState === 'RAPID')?.label || 'Subject'}.
              </p>
            </div>
          ) : (
            <div className="rounded-3xl bg-white/80 p-4 border border-black/[0.06] shadow-xs">
              <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm font-['Plus_Jakarta_Sans']">
                <Shield className="h-5 w-5" />
                <span>SURVEILLANCE NORMAL</span>
              </div>
              <p className="mt-1 text-xs text-[#8e8e93] font-['JetBrains_Mono']">
                All tracked subjects within standard velocity threshold.
              </p>
            </div>
          )}

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-white/80 p-3 border border-black/[0.06] shadow-xs">
              <span className="text-[10px] font-semibold text-[#8e8e93] font-['JetBrains_Mono']">TARGETS</span>
              <div className="text-2xl font-bold text-[#1c1c1e] font-['JetBrains_Mono']">{tracks.length}</div>
            </div>
            <div className="rounded-2xl bg-white/80 p-3 border border-black/[0.06] shadow-xs">
              <span className="text-[10px] font-semibold text-[#8e8e93] font-['JetBrains_Mono']">STATE</span>
              <div className={`text-base font-bold font-['JetBrains_Mono'] ${dominantMovement === 'RAPID' ? 'text-red-600' : dominantMovement === 'ACTIVE' ? 'text-amber-600' : 'text-emerald-600'}`}>
                {dominantMovement}
              </div>
            </div>
          </div>

          {/* Target List */}
          <div className="rounded-3xl bg-white/80 p-3.5 border border-black/[0.06] shadow-xs space-y-2">
            <div className="text-xs font-semibold text-[#1c1c1e] font-['JetBrains_Mono']">
              TRACKED SUBJECTS
            </div>
            {tracks.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-2 border border-black/[0.04] text-xs font-['JetBrains_Mono']">
                <span className="font-bold text-[#1c1c1e]">{t.label}</span>
                <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${t.movementState === 'RAPID' ? 'bg-red-500 text-white' : t.movementState === 'ACTIVE' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                  {t.movementState} ({t.velocityMps} m/s)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
