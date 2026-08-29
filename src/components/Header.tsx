import React from 'react';
import { 
  Shield, 
  Video, 
  Camera, 
  Sliders, 
  Info, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Radio
} from 'lucide-react';
import { InputMode, SystemStatus } from '../types';

interface HeaderProps {
  inputMode: InputMode;
  setInputMode: (mode: InputMode) => void;
  systemStatus: SystemStatus;
  presentationMode: boolean;
  setPresentationMode: (val: boolean) => void;
  audioEnabled: boolean;
  setAudioEnabled: (val: boolean) => void;
  onOpenSettings: () => void;
  onOpenAbout: () => void;
  onOpenUpload: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  inputMode,
  setInputMode,
  systemStatus,
  presentationMode,
  setPresentationMode,
  audioEnabled,
  setAudioEnabled,
  onOpenSettings,
  onOpenAbout,
  onOpenUpload,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-black/[0.06] bg-white/75 backdrop-blur-2xl transition-all shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left: Brand / Title */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/15 to-blue-600/20 border border-cyan-500/30 text-cyan-600 shadow-sm shadow-cyan-500/10">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-[#1c1c1e] text-base sm:text-lg font-['Plus_Jakarta_Sans']">
                HUMANSENSE AI
              </span>
              <span className="inline-flex items-center rounded-md bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-700 border border-cyan-500/25 font-['JetBrains_Mono']">
                DEMO V1
              </span>
            </div>
            <p className="text-[11px] text-[#8e8e93] hidden sm:block font-medium">
              Real-Time Human Movement Monitoring & Detection
            </p>
          </div>
        </div>

        {/* Center: Mode Selector Toggle */}
        <div className="flex items-center rounded-2xl bg-black/[0.04] p-1 border border-black/[0.06] shadow-inner">
          <button
            id="btn-mode-cctv"
            type="button"
            onClick={() => setInputMode('cctv')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
              inputMode === 'cctv'
                ? 'bg-white text-[#1c1c1e] shadow-sm border border-black/[0.06]'
                : 'text-[#636366] hover:text-[#1c1c1e] hover:bg-black/[0.02]'
            }`}
          >
            <Video className="h-3.5 w-3.5 text-cyan-600" />
            <span>CCTV Video</span>
          </button>

          <button
            id="btn-mode-webcam"
            type="button"
            onClick={() => setInputMode('webcam')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
              inputMode === 'webcam'
                ? 'bg-white text-[#1c1c1e] shadow-sm border border-black/[0.06]'
                : 'text-[#636366] hover:text-[#1c1c1e] hover:bg-black/[0.02]'
            }`}
          >
            <Camera className="h-3.5 w-3.5 text-emerald-600" />
            <span>Live Camera</span>
          </button>
        </div>

        {/* Right: Actions & Tools */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Status Indicator */}
          <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/80 px-3 py-1.5 border border-black/[0.06] text-xs font-['JetBrains_Mono'] shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
            </span>
            <span className="text-[#3a3a3c] text-[11px] font-medium">{systemStatus.engineMode}</span>
          </div>

          {/* Audio Alert Toggle */}
          <button
            id="btn-toggle-audio"
            type="button"
            title={audioEnabled ? 'Mute Alert Chimes' : 'Enable Alert Chimes'}
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
              audioEnabled
                ? 'border-cyan-500/30 bg-cyan-50 text-cyan-700 shadow-xs hover:bg-cyan-100/70'
                : 'border-black/[0.08] bg-white/80 text-[#8e8e93] hover:text-[#1c1c1e] shadow-xs hover:bg-white'
            }`}
          >
            {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {/* Presentation Mode */}
          <button
            id="btn-presentation-mode"
            type="button"
            onClick={() => setPresentationMode(!presentationMode)}
            className="hidden sm:flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-700 hover:bg-cyan-500/20 transition-all shadow-xs"
          >
            <Maximize2 className="h-3.5 w-3.5 text-cyan-600" />
            <span>Presentation</span>
          </button>

          {/* Settings */}
          <button
            id="btn-open-settings"
            type="button"
            title="Settings & Calibration"
            onClick={onOpenSettings}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/[0.08] bg-white/80 text-[#3a3a3c] hover:bg-white hover:text-black transition-all shadow-xs"
          >
            <Sliders className="h-4 w-4" />
          </button>

          {/* About */}
          <button
            id="btn-open-about"
            type="button"
            title="About HumanSense AI"
            onClick={onOpenAbout}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/[0.08] bg-white/80 text-[#3a3a3c] hover:bg-white hover:text-black transition-all shadow-xs"
          >
            <Info className="h-4 w-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
