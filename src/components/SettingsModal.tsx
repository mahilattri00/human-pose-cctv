import React, { useState } from 'react';
import { X, Sliders, Send, CheckCircle2, AlertCircle, Sparkles, Volume2, ShieldCheck, Code2 } from 'lucide-react';
import { AnalyzerType, SystemStatus } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  engineMode: AnalyzerType;
  setEngineMode: (mode: AnalyzerType) => void;
  systemStatus: SystemStatus;
  setSystemStatus: React.Dispatch<React.SetStateAction<SystemStatus>>;
  demoJsonString: string;
  onSaveDemoJson: (jsonStr: string) => Promise<boolean>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  engineMode,
  setEngineMode,
  systemStatus,
  setSystemStatus,
  demoJsonString,
  onSaveDemoJson,
}) => {
  const [jsonContent, setJsonContent] = useState(demoJsonString);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [telegramTestStatus, setTelegramTestStatus] = useState<string | null>(null);
  const [isTestingTelegram, setIsTestingTelegram] = useState(false);

  if (!isOpen) return null;

  const handleTestTelegram = async () => {
    setIsTestingTelegram(true);
    setTelegramTestStatus(null);
    try {
      const res = await fetch('/api/telegram/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: '🚨 HUMANSENSE AI — Test notification alert from calibration settings.',
        }),
      });
      const data = await res.json();
      if (data.configured && data.success) {
        setTelegramTestStatus('✅ Telegram alert dispatched successfully to target chat!');
      } else if (!data.configured) {
        setTelegramTestStatus('ℹ️ Telegram not configured. Add TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID to .env to enable.');
      } else {
        setTelegramTestStatus(`⚠️ Telegram error: ${data.error || 'Check credentials'}`);
      }
    } catch {
      setTelegramTestStatus('⚠️ Unable to connect to server API.');
    } finally {
      setIsTestingTelegram(false);
    }
  };

  const handleSaveJson = async () => {
    try {
      JSON.parse(jsonContent);
      const success = await onSaveDemoJson(jsonContent);
      if (success) {
        setSaveStatus('✅ Demo configuration updated successfully!');
        setTimeout(() => setSaveStatus(null), 3000);
      } else {
        setSaveStatus('⚠️ Failed to save configuration to server.');
      }
    } catch (e) {
      setSaveStatus('❌ Invalid JSON syntax. Please check formatting.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white/90 border border-black/[0.08] shadow-2xl p-6 my-8 max-h-[90vh] overflow-y-auto custom-scrollbar backdrop-blur-2xl text-[#1c1c1e]">
        {/* Close */}
        <button
          id="btn-close-settings-modal"
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-xl bg-black/[0.05] text-[#8e8e93] hover:text-[#1c1c1e] hover:bg-black/[0.08] transition-all"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-600 border border-cyan-500/20 shadow-xs">
            <Sliders className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1c1c1e] font-['Plus_Jakarta_Sans']">
              System Settings & Calibration
            </h3>
            <p className="text-xs text-[#8e8e93]">
              Configure analysis modes, alert sensitivity thresholds, and Telegram integration
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {/* 1. Analysis Mode */}
          <div className="rounded-2xl bg-black/[0.02] p-4 border border-black/[0.06]">
            <label className="block text-xs font-bold text-[#3a3a3c] mb-2 font-['JetBrains_Mono']">
              ANALYZER ENGINE MODE
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                id="btn-mode-demo"
                type="button"
                onClick={() => setEngineMode('demo')}
                className={`flex flex-col items-start rounded-2xl p-3 text-left border transition-all ${
                  engineMode === 'demo'
                    ? 'bg-cyan-50 border-cyan-400/60 shadow-xs ring-1 ring-cyan-400/40'
                    : 'bg-white border-black/[0.06] hover:border-black/[0.12] shadow-xs'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-cyan-500"></span>
                  <span className="text-xs font-bold text-[#1c1c1e] font-['JetBrains_Mono']">
                    Demo Analysis Mode
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#636366]">
                  Deterministic video timestamp synchronization from demo_events.json. Guaranteed reliable for exhibitions.
                </p>
              </button>

              <button
                id="btn-mode-real-ai"
                type="button"
                onClick={() => setEngineMode('real_ai')}
                className={`flex flex-col items-start rounded-2xl p-3 text-left border transition-all ${
                  engineMode === 'real_ai'
                    ? 'bg-emerald-50 border-emerald-400/60 shadow-xs ring-1 ring-emerald-400/40'
                    : 'bg-white border-black/[0.06] hover:border-black/[0.12] shadow-xs'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                  <span className="text-xs font-bold text-[#1c1c1e] font-['JetBrains_Mono']">
                    AI Analysis (YOLO-Pose Architecture)
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#636366]">
                  Prepared modular pipeline ready for PyTorch / YOLO Pose landmark weights integration.
                </p>
              </button>
            </div>
          </div>

          {/* 2. Alert Sensitivity & Cooldown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-black/[0.02] p-4 border border-black/[0.06]">
              <label className="block text-xs font-bold text-[#3a3a3c] mb-2 font-['JetBrains_Mono']">
                ALERT SENSITIVITY
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['LOW', 'MEDIUM', 'HIGH'] as const).map((lvl) => (
                  <button
                    id={`btn-sens-${lvl}`}
                    key={lvl}
                    type="button"
                    onClick={() => setSystemStatus((prev) => ({ ...prev, alertSensitivity: lvl }))}
                    className={`rounded-xl py-1.5 text-xs font-semibold font-['JetBrains_Mono'] border transition-all ${
                      systemStatus.alertSensitivity === lvl
                        ? 'bg-cyan-50 text-cyan-700 border-cyan-400/50 shadow-xs'
                        : 'bg-white text-[#636366] border-black/[0.06] hover:text-[#1c1c1e]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[10px] text-[#8e8e93] font-['JetBrains_Mono']">
                Adjusts minimum velocity threshold (m/s) before triggering rapid movement alert.
              </p>
            </div>

            <div className="rounded-2xl bg-black/[0.02] p-4 border border-black/[0.06]">
              <label className="block text-xs font-bold text-[#3a3a3c] mb-2 font-['JetBrains_Mono']">
                ALERT COOLDOWN
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[3, 5, 8].map((sec) => (
                  <button
                    id={`btn-cd-${sec}`}
                    key={sec}
                    type="button"
                    onClick={() => setSystemStatus((prev) => ({ ...prev, alertCooldownSec: sec }))}
                    className={`rounded-xl py-1.5 text-xs font-semibold font-['JetBrains_Mono'] border transition-all ${
                      systemStatus.alertCooldownSec === sec
                        ? 'bg-cyan-50 text-cyan-700 border-cyan-400/50 shadow-xs'
                        : 'bg-white text-[#636366] border-black/[0.06] hover:text-[#1c1c1e]'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[10px] text-[#8e8e93] font-['JetBrains_Mono']">
                Prevents alert notification flooding during continuous high-velocity movement.
              </p>
            </div>
          </div>

          {/* 3. Telegram Status & Testing */}
          <div className="rounded-2xl bg-black/[0.02] p-4 border border-black/[0.06]">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-[#3a3a3c] font-['JetBrains_Mono']">
                TELEGRAM BOT ALERT STATUS
              </label>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold font-['JetBrains_Mono'] ${
                systemStatus.telegramConfigured
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-[#636366] border border-black/[0.06]'
              }`}>
                <span className={`h-1.5 w-1.5 rounded-full ${systemStatus.telegramConfigured ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                {systemStatus.telegramConfigured ? 'Connected' : 'Not Configured (Ready)'}
              </span>
            </div>
            <p className="text-xs text-[#636366] mb-3">
              Server-side alert dispatching protects bot tokens. Set <code className="text-cyan-700 bg-cyan-50 px-1 py-0.5 rounded font-['JetBrains_Mono']">TELEGRAM_BOT_TOKEN</code> and <code className="text-cyan-700 bg-cyan-50 px-1 py-0.5 rounded font-['JetBrains_Mono']">TELEGRAM_CHAT_ID</code> in environment to activate live alerts.
            </p>

            <button
              id="btn-test-telegram"
              type="button"
              disabled={isTestingTelegram}
              onClick={handleTestTelegram}
              className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#1c1c1e] hover:bg-slate-50 transition-all border border-black/[0.08] shadow-xs"
            >
              <Send className="h-3.5 w-3.5 text-cyan-600" />
              <span>{isTestingTelegram ? 'Testing...' : 'Send Test Notification Ping'}</span>
            </button>

            {telegramTestStatus && (
              <p className="mt-2 text-xs font-['JetBrains_Mono'] text-[#3a3a3c]">
                {telegramTestStatus}
              </p>
            )}
          </div>

          {/* 4. Demo Configuration JSON Editor */}
          <div className="rounded-2xl bg-black/[0.02] p-4 border border-black/[0.06]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-cyan-600" />
                <label className="text-xs font-bold text-[#3a3a3c] font-['JetBrains_Mono']">
                  DEMO_EVENTS.JSON CONFIGURATION
                </label>
              </div>
              <button
                id="btn-save-demo-json"
                type="button"
                onClick={handleSaveJson}
                className="rounded-xl bg-cyan-600 px-3 py-1 text-xs font-bold text-white shadow-xs hover:bg-cyan-700 transition-all"
              >
                Save Changes
              </button>
            </div>
            <p className="text-[11px] text-[#8e8e93] mb-2">
              Modify timestamps, person IDs, and event descriptions without changing code.
            </p>
            <textarea
              id="textarea-demo-json"
              rows={6}
              value={jsonContent}
              onChange={(e) => setJsonContent(e.target.value)}
              className="w-full rounded-2xl bg-white p-3 text-xs font-['JetBrains_Mono'] text-[#1c1c1e] border border-black/[0.08] focus:border-cyan-500 focus:outline-none shadow-xs"
            />
            {saveStatus && (
              <p className="mt-2 text-xs font-['JetBrains_Mono'] text-[#3a3a3c]">
                {saveStatus}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            id="btn-done-settings"
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-[#1c1c1e] px-5 py-2 text-xs font-semibold text-white hover:bg-black transition-all shadow-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
