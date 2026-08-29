import React from 'react';
import { Users, Activity, Cpu, Radio, Zap, AlertTriangle } from 'lucide-react';
import { MovementState, SystemStatus } from '../types';

interface TelemetryCardsProps {
  peopleCount: number;
  dominantMovement: MovementState;
  systemStatus: SystemStatus;
  currentTimeStr: string;
  durationStr: string;
  cameraName: string;
  activeAlert: boolean;
}

export const TelemetryCards: React.FC<TelemetryCardsProps> = ({
  peopleCount,
  dominantMovement,
  systemStatus,
  currentTimeStr,
  durationStr,
  cameraName,
  activeAlert,
}) => {
  const getMovementColor = (state: MovementState) => {
    switch (state) {
      case 'RAPID':
        return {
          bg: 'bg-red-500/15 border-red-500/30 text-red-600',
          badge: 'bg-red-500 text-white',
          glow: 'shadow-red-500/20',
        };
      case 'ACTIVE':
        return {
          bg: 'bg-amber-500/15 border-amber-500/30 text-amber-600',
          badge: 'bg-amber-500 text-slate-900',
          glow: 'shadow-amber-500/20',
        };
      case 'STATIONARY':
        return {
          bg: 'bg-slate-200/60 border-slate-300 text-slate-600',
          badge: 'bg-slate-600 text-white',
          glow: 'shadow-none',
        };
      case 'NORMAL':
      default:
        return {
          bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600',
          badge: 'bg-emerald-500 text-slate-900',
          glow: 'shadow-emerald-500/20',
        };
    }
  };

  const moveStyle = getMovementColor(dominantMovement);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* 1. Monitored People Count */}
      <div 
        id="card-metric-people"
        className="relative overflow-hidden rounded-3xl bg-white/75 p-4 border border-black/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.03)] backdrop-blur-xl transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-black/[0.1]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93] font-['JetBrains_Mono']">
            Monitored People
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20">
            <Users className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1c1c1e] font-['JetBrains_Mono']">
            {String(peopleCount).padStart(2, '0')}
          </span>
          <span className="text-xs text-[#8e8e93] font-medium">Tracked Subjects</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#636366]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-cyan-500"></span>
          <span>Multi-target spatial tracking</span>
        </div>
      </div>

      {/* 2. Dominant Movement State */}
      <div 
        id="card-metric-movement"
        className={`relative overflow-hidden rounded-3xl p-4 border shadow-[0_4px_20px_rgba(0,0,0,0.03)] backdrop-blur-xl transition-all ${
          activeAlert 
            ? 'bg-red-50/90 border-red-400 ring-1 ring-red-400/40 shadow-red-500/10 animate-pulse' 
            : 'bg-white/75 border-black/[0.06] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-black/[0.1]'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93] font-['JetBrains_Mono']">
            Movement State
          </span>
          <div className={`flex h-7 w-7 items-center justify-center rounded-xl border ${moveStyle.bg}`}>
            {dominantMovement === 'RAPID' ? (
              <AlertTriangle className="h-4 w-4 text-red-600" />
            ) : (
              <Activity className="h-4 w-4" />
            )}
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className={`text-xl sm:text-2xl font-bold tracking-tight font-['JetBrains_Mono'] ${
            dominantMovement === 'RAPID' ? 'text-red-600' : 'text-[#1c1c1e]'
          }`}>
            {dominantMovement}
          </span>
          {dominantMovement === 'RAPID' && (
            <span className="inline-flex items-center rounded-md bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-600 border border-red-500/30">
              ALERT
            </span>
          )}
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#636366]">
          <span className={`inline-block h-1.5 w-1.5 rounded-full ${dominantMovement === 'RAPID' ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
          <span>{dominantMovement === 'RAPID' ? 'Significant velocity surge' : 'Kinetic baseline normal'}</span>
        </div>
      </div>

      {/* 3. System Status */}
      <div 
        id="card-metric-system"
        className="relative overflow-hidden rounded-3xl bg-white/75 p-4 border border-black/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.03)] backdrop-blur-xl transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-black/[0.1]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93] font-['JetBrains_Mono']">
            System Status
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
            <Cpu className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-xl sm:text-2xl font-bold tracking-tight text-emerald-600 font-['JetBrains_Mono']">
            ONLINE
          </span>
          <span className="text-xs text-[#8e8e93] font-medium">30 FPS</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#636366]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
          <span className="truncate">{systemStatus.engineMode}</span>
        </div>
      </div>

      {/* 4. Stream & Timestamp Status */}
      <div 
        id="card-metric-camera"
        className="relative overflow-hidden rounded-3xl bg-white/75 p-4 border border-black/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.03)] backdrop-blur-xl transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-black/[0.1]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93] font-['JetBrains_Mono']">
            Feed Timestamp
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 border border-purple-500/20">
            <Radio className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-xl sm:text-2xl font-bold tracking-tight text-[#1c1c1e] font-['JetBrains_Mono']">
            {currentTimeStr}
          </span>
          <span className="text-xs text-[#8e8e93] font-['JetBrains_Mono'] font-medium">/ {durationStr}</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#636366] truncate">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-purple-500 shrink-0"></span>
          <span className="truncate">{cameraName}</span>
        </div>
      </div>
    </div>
  );
};
