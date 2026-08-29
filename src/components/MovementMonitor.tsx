import React from 'react';
import { PersonTrack, MovementState } from '../types';
import { Activity, AlertTriangle, CheckCircle, Clock, Zap, Gauge } from 'lucide-react';

interface MovementMonitorProps {
  tracks: PersonTrack[];
}

export const MovementMonitor: React.FC<MovementMonitorProps> = ({ tracks }) => {
  const getStateBadge = (state: MovementState) => {
    switch (state) {
      case 'RAPID':
        return {
          bg: 'bg-red-50 border-red-200 text-red-700',
          dot: 'bg-red-500 animate-ping',
          icon: AlertTriangle,
          label: 'Rapid ⚠',
        };
      case 'ACTIVE':
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-700',
          dot: 'bg-amber-500',
          icon: Zap,
          label: 'Active',
        };
      case 'STATIONARY':
        return {
          bg: 'bg-slate-100 border-slate-200 text-slate-600',
          dot: 'bg-slate-400',
          icon: Clock,
          label: 'Stationary',
        };
      case 'NORMAL':
      default:
        return {
          bg: 'bg-emerald-50 border-emerald-200 text-emerald-700',
          dot: 'bg-emerald-500',
          icon: CheckCircle,
          label: 'Normal',
        };
    }
  };

  return (
    <div className="rounded-3xl bg-white/75 p-5 border border-black/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.03)] backdrop-blur-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 border border-cyan-500/20">
            <Gauge className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1c1c1e] font-['Plus_Jakarta_Sans']">
              Multi-Person Movement Monitor
            </h3>
            <p className="text-[11px] text-[#8e8e93] font-['JetBrains_Mono']">
              Independent Target Kinetic Analysis ({tracks.length} Subjects)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-['JetBrains_Mono'] text-[#8e8e93]">
          <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>Normal</span>
          <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>Active</span>
          <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-red-500"></span>Rapid</span>
        </div>
      </div>

      {/* Grid of Person Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {tracks.length === 0 ? (
          <div className="col-span-full py-8 text-center text-xs text-[#8e8e93] font-['JetBrains_Mono']">
            No subjects currently in sensor field of view.
          </div>
        ) : (
          tracks.map((track) => {
            const badge = getStateBadge(track.movementState);
            const isRapid = track.movementState === 'RAPID';

            return (
              <div
                id={`card-person-${track.id}`}
                key={track.id}
                className={`relative overflow-hidden rounded-2xl p-4 border transition-all ${
                  isRapid
                    ? 'bg-red-50/80 border-red-300 shadow-sm ring-1 ring-red-400/40'
                    : 'bg-white border-black/[0.06] shadow-xs hover:border-black/[0.12]'
                }`}
              >
                {/* Person Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span 
                      className="h-2.5 w-2.5 rounded-full shadow-xs" 
                      style={{ backgroundColor: track.color }}
                    />
                    <span className="text-xs font-bold text-[#1c1c1e] font-['JetBrains_Mono']">
                      {track.label}
                    </span>
                  </div>

                  <span className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[10px] font-bold uppercase font-['JetBrains_Mono'] border ${badge.bg}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                    {badge.label}
                  </span>
                </div>

                {/* Role / Type */}
                <div className="mt-1 text-[11px] text-[#8e8e93]">
                  Role: <span className="text-[#3a3a3c] font-medium">{track.role || 'Tracked Subject'}</span>
                </div>

                {/* Movement Score Gauge */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[10px] font-['JetBrains_Mono'] text-[#8e8e93] mb-1">
                    <span>Movement Score</span>
                    <span className="font-bold text-[#1c1c1e]">{track.movementScore}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden border border-black/[0.04]">
                    <div
                      style={{ width: `${Math.min(100, track.movementScore)}%` }}
                      className={`h-full transition-all duration-200 ${
                        isRapid ? 'bg-red-500' : track.movementState === 'ACTIVE' ? 'bg-amber-400' : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>

                {/* Telemetry Metrics Footer */}
                <div className="mt-3 grid grid-cols-2 gap-2 pt-2 border-t border-black/[0.04] text-[11px] font-['JetBrains_Mono']">
                  <div>
                    <span className="text-[#8e8e93] text-[10px]">VELOCITY:</span>
                    <div className="font-semibold text-[#1c1c1e]">{track.velocityMps} m/s</div>
                  </div>
                  <div>
                    <span className="text-[#8e8e93] text-[10px]">CONFIDENCE:</span>
                    <div className="font-semibold text-cyan-700">{(track.confidence * 100).toFixed(0)}% (Demo)</div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
