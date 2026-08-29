import React, { useState } from 'react';
import { AlertEvent } from '../types';
import { AlertTriangle, Clock, ShieldAlert, ChevronRight, Trash2, Filter } from 'lucide-react';

interface AlertHistoryProps {
  alerts: AlertEvent[];
  onJumpToTime: (timestamp: number, cameraId: string) => void;
  onClearAlerts: () => void;
}

export const AlertHistory: React.FC<AlertHistoryProps> = ({
  alerts,
  onJumpToTime,
  onClearAlerts,
}) => {
  const [filter, setFilter] = useState<'all' | 'alert' | 'warning'>('all');

  const filteredAlerts = alerts.filter((a) => {
    if (filter === 'all') return true;
    return a.severity === filter;
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="rounded-3xl bg-white/75 p-5 border border-black/[0.06] shadow-[0_4px_20px_rgba(0,0,0,0.03)] backdrop-blur-xl flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-red-500/10 text-red-600 border border-red-500/20">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1c1c1e] font-['Plus_Jakarta_Sans']">
              Alert Event History
            </h3>
            <p className="text-[11px] text-[#8e8e93] font-['JetBrains_Mono']">
              Incident Logging & Playback Triggers ({alerts.length})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Pill */}
          <div className="flex items-center rounded-xl bg-black/[0.04] p-0.5 border border-black/[0.06] text-[10px] font-['JetBrains_Mono']">
            <button
              id="filter-all"
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-lg px-2 py-0.5 transition-all ${
                filter === 'all' ? 'bg-white text-[#1c1c1e] font-bold shadow-xs' : 'text-[#636366]'
              }`}
            >
              All
            </button>
            <button
              id="filter-alerts"
              type="button"
              onClick={() => setFilter('alert')}
              className={`rounded-lg px-2 py-0.5 transition-all ${
                filter === 'alert' ? 'bg-red-500 text-white font-bold shadow-xs' : 'text-[#636366]'
              }`}
            >
              Rapid
            </button>
          </div>

          {/* Clear Button */}
          {alerts.length > 0 && (
            <button
              id="btn-clear-alerts"
              type="button"
              title="Clear Alert Log"
              onClick={onClearAlerts}
              className="flex h-7 w-7 items-center justify-center rounded-xl bg-white text-[#8e8e93] hover:text-red-600 hover:bg-red-50 transition-all border border-black/[0.08] shadow-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Alert Feed List */}
      <div className="flex-1 overflow-y-auto max-h-[340px] space-y-2 pr-1 custom-scrollbar">
        {filteredAlerts.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#8e8e93] font-['JetBrains_Mono']">
            No incident events recorded yet.
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div
              id={`alert-item-${alert.id}`}
              key={alert.id}
              className="group relative flex items-center justify-between rounded-2xl bg-white p-3 border border-black/[0.06] shadow-xs hover:border-cyan-500/40 hover:shadow-sm transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 border border-red-200">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#1c1c1e] font-['Plus_Jakarta_Sans']">
                      {alert.message}
                    </span>
                    <span className="rounded-md bg-red-50 px-1.5 py-0.2 text-[9px] font-bold text-red-700 font-['JetBrains_Mono'] border border-red-200 uppercase">
                      {alert.movementType}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#8e8e93] font-['JetBrains_Mono']">
                    <span>{alert.cameraName}</span>
                    <span>•</span>
                    <span className="text-[#3a3a3c] font-medium">{alert.personLabel}</span>
                    <span>•</span>
                    <span className="text-cyan-700 font-semibold">At {formatTime(alert.videoTimestamp)}</span>
                    <span>•</span>
                    <span className="text-[#aeaeb2]">{alert.timestamp}</span>
                  </div>
                </div>
              </div>

              {/* Jump to Moment Button */}
              <button
                id={`btn-jump-${alert.id}`}
                type="button"
                onClick={() => onJumpToTime(alert.videoTimestamp, alert.cameraId)}
                className="shrink-0 flex items-center gap-1 rounded-xl bg-cyan-50 px-2.5 py-1.5 text-xs font-semibold text-cyan-700 border border-cyan-500/25 shadow-xs opacity-90 group-hover:opacity-100 hover:bg-cyan-100/70 transition-all"
              >
                <span>Jump</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
