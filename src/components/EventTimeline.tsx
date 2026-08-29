import React from 'react';
import { DemoEvent } from '../types';
import { Clock, AlertTriangle, ShieldCheck, Activity } from 'lucide-react';

interface EventTimelineProps {
  events: DemoEvent[];
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}

export const EventTimeline: React.FC<EventTimelineProps> = ({
  events,
  currentTime,
  duration,
  onSeek,
}) => {
  const safeDuration = duration > 0 ? duration : 45;
  const progressPercent = Math.min(100, Math.max(0, (currentTime / safeDuration) * 100));

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getEventBadge = (type: DemoEvent['type']) => {
    switch (type) {
      case 'rapid_movement':
        return {
          bg: 'bg-red-50 border-red-300 text-red-700 hover:bg-red-100',
          dot: 'bg-red-500 animate-pulse',
          icon: AlertTriangle,
          label: 'Rapid Movement',
          barColor: 'bg-red-500/70',
        };
      case 'active':
        return {
          bg: 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100',
          dot: 'bg-amber-500',
          icon: Activity,
          label: 'Active Movement',
          barColor: 'bg-amber-500/60',
        };
      case 'stationary':
        return {
          bg: 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200',
          dot: 'bg-slate-400',
          icon: Clock,
          label: 'Stationary',
          barColor: 'bg-slate-300',
        };
      case 'normal':
      default:
        return {
          bg: 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100',
          dot: 'bg-emerald-500',
          icon: ShieldCheck,
          label: 'Normal Movement',
          barColor: 'bg-emerald-500/50',
        };
    }
  };

  return (
    <div className="w-full rounded-3xl bg-white/75 p-4 border border-black/[0.06] backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-cyan-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[#1c1c1e] font-['JetBrains_Mono']">
            Synchronized Event Timeline
          </span>
          <span className="text-[11px] text-[#8e8e93] font-['JetBrains_Mono']">
            (Click marker to jump)
          </span>
        </div>
        <div className="text-xs font-semibold text-[#8e8e93] font-['JetBrains_Mono']">
          <span className="text-cyan-700">{formatTime(currentTime)}</span> / {formatTime(safeDuration)}
        </div>
      </div>

      {/* Main Track Bar with Segments */}
      <div 
        className="relative h-7 w-full cursor-pointer rounded-xl bg-black/[0.04] p-1 border border-black/[0.06] overflow-hidden"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const pct = Math.max(0, Math.min(1, clickX / rect.width));
          onSeek(pct * safeDuration);
        }}
      >
        {/* Render event segments on track */}
        {events.map((evt) => {
          const startPct = (evt.start / safeDuration) * 100;
          const widthPct = ((evt.end - evt.start) / safeDuration) * 100;
          const badge = getEventBadge(evt.type);

          return (
            <div
              key={evt.id}
              style={{ left: `${startPct}%`, width: `${widthPct}%` }}
              className={`absolute top-1 bottom-1 rounded-sm ${badge.barColor} transition-all`}
              title={`${formatTime(evt.start)} - ${formatTime(evt.end)}: ${evt.label}`}
            />
          );
        })}

        {/* Playhead Progress Bar */}
        <div
          style={{ width: `${progressPercent}%` }}
          className="absolute top-0 bottom-0 left-0 bg-cyan-500/20 border-r-2 border-cyan-600 pointer-events-none transition-all duration-75"
        />

        {/* Playhead cursor dot */}
        <div
          style={{ left: `calc(${progressPercent}% - 4px)` }}
          className="absolute top-1/2 -translate-y-1/2 h-4 w-2 rounded-full bg-cyan-600 shadow-md shadow-cyan-500/30 pointer-events-none"
        />
      </div>

      {/* Interactive Event Pill Markers */}
      <div className="mt-3 flex flex-wrap gap-2 items-center">
        {events.map((evt) => {
          const badge = getEventBadge(evt.type);
          const isCurrent = currentTime >= evt.start && currentTime < evt.end;

          return (
            <button
              id={`btn-evt-${evt.id}`}
              key={evt.id}
              type="button"
              onClick={() => onSeek(evt.start)}
              className={`group flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-['JetBrains_Mono'] border transition-all ${
                isCurrent
                  ? 'ring-2 ring-cyan-500/50 shadow-sm ' + badge.bg
                  : badge.bg
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${badge.dot}`} />
              <span className="font-medium opacity-80">
                {formatTime(evt.start)}–{formatTime(evt.end)}
              </span>
              <span className="font-semibold text-[#1c1c1e]">
                {evt.label}
              </span>
              {evt.type === 'rapid_movement' && (
                <span className="rounded-md bg-red-600 px-1 py-0.2 text-[9px] font-bold text-white uppercase">
                  ⚠ Alert
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
