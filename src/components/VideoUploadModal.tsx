import React, { useState, useRef } from 'react';
import { X, UploadCloud, Film, CheckCircle2, AlertCircle } from 'lucide-react';
import { UploadedVideoData } from '../types';

interface VideoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: (video: UploadedVideoData) => void;
}

export const VideoUploadModal: React.FC<VideoUploadModalProps> = ({
  isOpen,
  onClose,
  onUploadSuccess,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [cameraName, setCameraName] = useState('CUSTOM CCTV FEED');
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(45);
  const [resolution, setResolution] = useState('1920x1080');
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFile = (file: File) => {
    setError(null);
    const validTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp4|webm|mov)$/i)) {
      setError('Unsupported file format. Please upload MP4, WEBM, or MOV video.');
      return;
    }

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setVideoPreviewUrl(url);

    // Read video metadata duration & resolution
    const tempVideo = document.createElement('video');
    tempVideo.src = url;
    tempVideo.onloadedmetadata = () => {
      setDuration(Math.round(tempVideo.duration) || 45);
      setResolution(`${tempVideo.videoWidth || 1920}x${tempVideo.videoHeight || 1080}`);
    };
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleConfirm = () => {
    if (!selectedFile || !videoPreviewUrl) return;

    const newVideo: UploadedVideoData = {
      id: `custom-cctv-${Date.now()}`,
      name: cameraName.trim() || selectedFile.name,
      url: videoPreviewUrl,
      file: selectedFile,
      duration,
      resolution,
      sizeMb: Number((selectedFile.size / (1024 * 1024)).toFixed(2)),
      createdAt: Date.now(),
    };

    onUploadSuccess(newVideo);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-white/90 border border-black/[0.08] shadow-2xl p-6 backdrop-blur-2xl text-[#1c1c1e]">
        {/* Close Button */}
        <button
          id="btn-close-upload-modal"
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-xl bg-black/[0.05] text-[#8e8e93] hover:text-[#1c1c1e] hover:bg-black/[0.08] transition-all"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-600 border border-cyan-500/20 shadow-xs">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1c1c1e] font-['Plus_Jakarta_Sans']">
              Upload CCTV Video Footage
            </h3>
            <p className="text-xs text-[#8e8e93]">
              MP4, WEBM, or MOV formats supported for playback analysis
            </p>
          </div>
        </div>

        {/* Drag & Drop Box */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-7 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-cyan-500 bg-cyan-50/50'
              : 'border-black/[0.12] bg-black/[0.02] hover:border-cyan-500/50 hover:bg-black/[0.04]'
          }`}
        >
          <input
            ref={fileInputRef}
            id="input-file-cctv"
            type="file"
            accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFile(e.target.files[0]);
              }
            }}
          />

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-600 border border-cyan-500/20 mb-3 group-hover:scale-105 transition-transform shadow-xs">
            <UploadCloud className="h-6 w-6" />
          </div>

          <p className="text-xs font-semibold text-[#1c1c1e] font-['Plus_Jakarta_Sans']">
            {selectedFile ? selectedFile.name : 'Drop CCTV footage here, or browse'}
          </p>
          <p className="mt-1 text-[11px] text-[#8e8e93] font-['JetBrains_Mono']">
            Supported: MP4, WEBM, MOV • Max 200MB
          </p>
        </div>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-red-50 p-2.5 text-xs text-red-700 border border-red-200 shadow-xs">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Video Preview Details */}
        {selectedFile && (
          <div className="mt-4 space-y-3 rounded-2xl bg-black/[0.02] p-4 border border-black/[0.06]">
            <div>
              <label className="block text-[11px] font-semibold text-[#636366] mb-1">
                Camera Feed Label
              </label>
              <input
                id="input-camera-label"
                type="text"
                value={cameraName}
                onChange={(e) => setCameraName(e.target.value)}
                className="w-full rounded-xl bg-white px-3 py-1.5 text-xs text-[#1c1c1e] border border-black/[0.08] focus:border-cyan-500 focus:outline-none shadow-xs"
                placeholder="e.g. CCTV CAMERA 03 — Lobby Entrance"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-['JetBrains_Mono']">
              <div className="rounded-xl bg-white p-2 border border-black/[0.06] shadow-xs">
                <span className="text-[#8e8e93] text-[10px]">DURATION</span>
                <div className="font-semibold text-[#1c1c1e]">{duration}s</div>
              </div>
              <div className="rounded-xl bg-white p-2 border border-black/[0.06] shadow-xs">
                <span className="text-[#8e8e93] text-[10px]">RESOLUTION</span>
                <div className="font-semibold text-cyan-700">{resolution}</div>
              </div>
              <div className="rounded-xl bg-white p-2 border border-black/[0.06] shadow-xs">
                <span className="text-[#8e8e93] text-[10px]">SIZE</span>
                <div className="font-semibold text-[#1c1c1e]">
                  {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            id="btn-cancel-upload"
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-[#8e8e93] hover:text-[#1c1c1e] transition-all"
          >
            Cancel
          </button>
          <button
            id="btn-confirm-upload"
            type="button"
            disabled={!selectedFile}
            onClick={handleConfirm}
            className="flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-700 disabled:opacity-40 disabled:pointer-events-none transition-all shadow-xs"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Load Video Feed</span>
          </button>
        </div>
      </div>
    </div>
  );
};
