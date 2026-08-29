import React from 'react';
import { X, Shield, Cpu, Layers, Target, CheckCircle2, AlertCircle } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white/90 border border-black/[0.08] shadow-2xl p-6 my-8 max-h-[90vh] overflow-y-auto custom-scrollbar backdrop-blur-2xl text-[#1c1c1e]">
        {/* Close */}
        <button
          id="btn-close-about-modal"
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-xl bg-black/[0.05] text-[#8e8e93] hover:text-[#1c1c1e] hover:bg-black/[0.08] transition-all"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-600 border border-cyan-500/20 shadow-xs">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#1c1c1e] font-['Plus_Jakarta_Sans']">
                ABOUT HUMANSENSE AI
              </h3>
              <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-[10px] font-bold text-cyan-700 border border-cyan-500/25 font-['JetBrains_Mono']">
                PROTOTYPE V1
              </span>
            </div>
            <p className="text-xs text-[#8e8e93]">
              Real-Time Human Movement Monitoring & Incident Classification
            </p>
          </div>
        </div>

        <div className="space-y-5 text-xs text-[#3a3a3c]">
          {/* Mission Quote */}
          <div className="rounded-2xl bg-cyan-50/80 p-4 border border-cyan-500/25 text-cyan-900 shadow-xs">
            <p className="font-medium leading-relaxed">
              "HumanSense AI is a computer-vision prototype designed to monitor human movement and provide real-time visual alerts for significant movement events."
            </p>
          </div>

          {/* Architecture & Workflow */}
          <div className="rounded-2xl bg-black/[0.02] p-4 border border-black/[0.06]">
            <h4 className="text-xs font-bold text-[#1c1c1e] font-['JetBrains_Mono'] uppercase tracking-wider mb-3">
              SYSTEM WORKFLOW PIPELINE
            </h4>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-['JetBrains_Mono'] text-[#636366]">
              <div className="rounded-xl bg-white px-2.5 py-1.5 border border-black/[0.06] text-cyan-700 font-semibold shadow-xs">
                1. CCTV / Webcam
              </div>
              <span>→</span>
              <div className="rounded-xl bg-white px-2.5 py-1.5 border border-black/[0.06] text-blue-700 font-semibold shadow-xs">
                2. Human Detection
              </div>
              <span>→</span>
              <div className="rounded-xl bg-white px-2.5 py-1.5 border border-black/[0.06] text-amber-700 font-semibold shadow-xs">
                3. Movement Analysis
              </div>
              <span>→</span>
              <div className="rounded-xl bg-white px-2.5 py-1.5 border border-black/[0.06] text-red-600 font-semibold shadow-xs">
                4. Classification & Alert
              </div>
              <span>→</span>
              <div className="rounded-xl bg-white px-2.5 py-1.5 border border-black/[0.06] text-emerald-700 font-semibold shadow-xs">
                5. Dashboard & History
              </div>
            </div>
          </div>

          {/* Technology Stack */}
          <div className="rounded-2xl bg-black/[0.02] p-4 border border-black/[0.06]">
            <h4 className="text-xs font-bold text-[#1c1c1e] font-['JetBrains_Mono'] uppercase tracking-wider mb-3">
              TECHNOLOGY STACK
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-['JetBrains_Mono']">
              <div className="rounded-xl bg-white p-2.5 border border-black/[0.06] shadow-xs">
                <span className="text-[#8e8e93] block text-[10px]">CORE RUNTIME</span>
                <span className="font-bold text-[#1c1c1e]">Python / Node.js</span>
              </div>
              <div className="rounded-xl bg-white p-2.5 border border-black/[0.06] shadow-xs">
                <span className="text-[#8e8e93] block text-[10px]">COMPUTER VISION</span>
                <span className="font-bold text-cyan-700">OpenCV / Canvas Engine</span>
              </div>
              <div className="rounded-xl bg-white p-2.5 border border-black/[0.06] shadow-xs">
                <span className="text-[#8e8e93] block text-[10px]">POSE ESTIMATION</span>
                <span className="font-bold text-emerald-700">YOLO Pose (Prepared)</span>
              </div>
              <div className="rounded-xl bg-white p-2.5 border border-black/[0.06] shadow-xs">
                <span className="text-[#8e8e93] block text-[10px]">FRAMEWORK</span>
                <span className="font-bold text-purple-700">PyTorch Architecture</span>
              </div>
              <div className="rounded-xl bg-white p-2.5 border border-black/[0.06] shadow-xs">
                <span className="text-[#8e8e93] block text-[10px]">FRONTEND UI</span>
                <span className="font-bold text-blue-700">React 19 / Tailwind CSS</span>
              </div>
              <div className="rounded-xl bg-white p-2.5 border border-black/[0.06] shadow-xs">
                <span className="text-[#8e8e93] block text-[10px]">INTEGRATIONS</span>
                <span className="font-bold text-amber-700">Telegram Bot Ready</span>
              </div>
            </div>
          </div>

          {/* Potential Applications */}
          <div className="rounded-2xl bg-black/[0.02] p-4 border border-black/[0.06]">
            <h4 className="text-xs font-bold text-[#1c1c1e] font-['JetBrains_Mono'] uppercase tracking-wider mb-2">
              POTENTIAL APPLICATIONS
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#3a3a3c] font-['Plus_Jakarta_Sans']">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                <span>Crowd Monitoring & Anomaly Detection</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                <span>School Environments & Safety Zones</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                <span>Public Spaces & Transit Hubs</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                <span>Industrial Safety & Training Environments</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                <span>Athletic Movement & Sports Analysis</span>
              </li>
            </ul>
          </div>

          {/* Prototype Transparency Disclosure */}
          <div className="rounded-2xl bg-amber-50/70 p-3.5 border border-amber-200/80 text-[11px] text-[#636366] flex items-start gap-2.5 shadow-xs">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#1c1c1e]">Exhibition Prototype Disclosure:</strong> This version is an interactive demonstration prototype built to validate user experience, event synchronization, and alert dispatching. Real computer vision model weights can be attached to the prepared <code className="text-amber-800 bg-amber-100/70 px-1 py-0.5 rounded font-['JetBrains_Mono']">MovementAnalyzer</code> interface.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            id="btn-close-about"
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-[#1c1c1e] px-5 py-2 text-xs font-semibold text-white hover:bg-black transition-all shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
