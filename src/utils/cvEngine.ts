import { AnalyzerType, PersonTrack } from '../types';

export interface RenderOverlayOptions {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  tracks: PersonTrack[];
  cameraName: string;
  timestampStr: string;
  engineMode: AnalyzerType;
  showTrajectories?: boolean;
  activeAlert?: boolean;
  alertMessage?: string;
  fps?: number;
}

export function drawComputerVisionOverlay(options: RenderOverlayOptions) {
  const {
    ctx,
    width,
    height,
    tracks,
    cameraName,
    timestampStr,
    engineMode,
    showTrajectories = true,
    activeAlert = false,
    alertMessage,
    fps = 30,
  } = options;

  ctx.clearRect(0, 0, width, height);

  // 1. Draw subtle CCTV scanlines and vignette for authentic surveillance aesthetic
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  for (let y = 0; y < height; y += 4) {
    ctx.fillRect(0, y, width, 1);
  }
  ctx.restore();

  // 2. Draw Trajectory Trails
  if (showTrajectories) {
    tracks.forEach((track) => {
      if (!track.trajectory || track.trajectory.length < 2) return;

      ctx.save();
      ctx.beginPath();
      const first = track.trajectory[0];
      ctx.moveTo(first.x * width, first.y * height);

      for (let i = 1; i < track.trajectory.length; i++) {
        const pt = track.trajectory[i];
        ctx.lineTo(pt.x * width, pt.y * height);
      }

      ctx.strokeStyle = track.alertState
        ? 'rgba(239, 68, 68, 0.65)'
        : track.movementState === 'ACTIVE'
        ? 'rgba(245, 158, 11, 0.55)'
        : 'rgba(16, 185, 129, 0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();

      // Trajectory points
      track.trajectory.forEach((pt, idx) => {
        if (idx % 3 === 0) {
          ctx.beginPath();
          ctx.arc(pt.x * width, pt.y * height, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = track.color;
          ctx.fill();
        }
      });
      ctx.restore();
    });
  }

  // 3. Draw Person Tracking Bounding Boxes
  tracks.forEach((track) => {
    const x = track.bbox.x * width;
    const y = track.bbox.y * height;
    const w = track.bbox.w * width;
    const h = track.bbox.h * height;

    const isRapid = track.movementState === 'RAPID';
    const isActive = track.movementState === 'ACTIVE';

    const baseColor = isRapid ? '#ef4444' : isActive ? '#f59e0b' : '#10b981';
    const alphaFill = isRapid ? 'rgba(239, 68, 68, 0.12)' : isActive ? 'rgba(245, 158, 11, 0.08)' : 'rgba(16, 185, 129, 0.05)';

    ctx.save();

    // Subtle box fill
    ctx.fillStyle = alphaFill;
    ctx.fillRect(x, y, w, h);

    // Corner bracket lengths
    const cornerLength = Math.min(18, Math.min(w, h) * 0.3);

    ctx.strokeStyle = baseColor;
    ctx.lineWidth = isRapid ? 2.5 : 1.8;
    ctx.lineCap = 'square';

    // Top-Left corner
    ctx.beginPath();
    ctx.moveTo(x, y + cornerLength);
    ctx.lineTo(x, y);
    ctx.lineTo(x + cornerLength, y);
    ctx.stroke();

    // Top-Right corner
    ctx.beginPath();
    ctx.moveTo(x + w - cornerLength, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + cornerLength);
    ctx.stroke();

    // Bottom-Left corner
    ctx.beginPath();
    ctx.moveTo(x, y + h - cornerLength);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + cornerLength, y + h);
    ctx.stroke();

    // Bottom-Right corner
    ctx.beginPath();
    ctx.moveTo(x + w - cornerLength, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y + h - cornerLength);
    ctx.stroke();

    // Thin bounding box border
    ctx.strokeStyle = isRapid ? 'rgba(239, 68, 68, 0.35)' : 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);

    // Movement Vector indicator line
    if (track.velocityMps > 0.5) {
      const vecLength = Math.min(45, track.velocityMps * 7);
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + h / 2);
      ctx.lineTo(x + w / 2 + (isRapid ? vecLength * 1.2 : vecLength), y + h / 2);
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Vector arrow head
      ctx.beginPath();
      ctx.arc(x + w / 2 + (isRapid ? vecLength * 1.2 : vecLength), y + h / 2, 3, 0, Math.PI * 2);
      ctx.fillStyle = baseColor;
      ctx.fill();
    }

    // Label Header Tag (Above Bounding Box)
    const labelText = track.label;
    const stateText = track.movementState;
    const velocityText = `${track.velocityMps} m/s`;

    ctx.font = '600 11px "JetBrains Mono", monospace';
    const tagText = `${labelText} [${stateText}]`;
    const textMetrics = ctx.measureText(tagText);
    const tagWidth = textMetrics.width + 16;
    const tagHeight = 20;

    const tagY = y > 24 ? y - tagHeight - 2 : y + 2;

    // Tag background
    ctx.fillStyle = isRapid ? 'rgba(239, 68, 68, 0.92)' : 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.roundRect(x, tagY, tagWidth, tagHeight, 4);
    ctx.fill();
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Tag text
    ctx.fillStyle = isRapid ? '#ffffff' : '#f8fafc';
    ctx.fillText(tagText, x + 8, tagY + 14);

    // Velocity & Score Badge (Bottom of Bounding Box)
    const subTagText = `SPD: ${velocityText} • SCR: ${track.movementScore}%`;
    ctx.font = '500 10px "JetBrains Mono", monospace';
    const subMetrics = ctx.measureText(subTagText);
    const subWidth = subMetrics.width + 12;
    const subHeight = 18;
    const subY = y + h < height - 22 ? y + h + 2 : y + h - subHeight - 2;

    ctx.fillStyle = 'rgba(10, 15, 25, 0.82)';
    ctx.beginPath();
    ctx.roundRect(x, subY, subWidth, subHeight, 3);
    ctx.fill();
    ctx.fillStyle = isRapid ? '#fca5a5' : isActive ? '#fde68a' : '#a7f3d0';
    ctx.fillText(subTagText, x + 6, subY + 13);

    ctx.restore();
  });

  // 4. Top Overlay HUD (Watermark, Mode, Camera Info)
  ctx.save();
  // Mode pill in top-left
  const modeLabel = engineMode === 'demo' ? 'DEMO ANALYSIS' : 'AI ANALYSIS (YOLO-Pose)';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  const modeMetrics = ctx.measureText(modeLabel);
  const pillW = modeMetrics.width + 24;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(14, 14, pillW, 24, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Glowing status dot
  ctx.beginPath();
  ctx.arc(24, 26, 4, 0, Math.PI * 2);
  ctx.fillStyle = engineMode === 'demo' ? '#38bdf8' : '#10b981';
  ctx.fill();

  ctx.fillStyle = '#f1f5f9';
  ctx.fillText(modeLabel, 34, 30);

  // Top-Right Live Camera HUD
  const camInfo = `${cameraName} • ${timestampStr} • ${fps} FPS`;
  ctx.font = '500 11px "JetBrains Mono", monospace';
  const camMetrics = ctx.measureText(camInfo);
  const camW = camMetrics.width + 18;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(width - camW - 14, 14, camW, 24, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.fillText(camInfo, width - camW - 5, 30);

  // 5. Active Rapid Movement Alert Banner inside Video HUD
  if (activeAlert) {
    const alertW = Math.min(width - 32, 440);
    const alertH = 44;
    const alertX = (width - alertW) / 2;
    const alertY = height - alertH - 24;

    ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
    ctx.shadowColor = 'rgba(239, 68, 68, 0.6)';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.roundRect(alertX, alertY, alertW, alertH, 8);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('⚠ RAPID MOVEMENT DETECTED', alertX + 16, alertY + 20);

    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    const msg = alertMessage || 'Abnormal velocity detected. Subject requires verification.';
    ctx.fillText(msg.slice(0, 48), alertX + 16, alertY + 36);
  }

  ctx.restore();
}

/**
 * Synthetic CCTV surveillance scene generator
 * Renders an authentic perspective corridor with architectural depth, lighting, and ambient noise
 * so the video viewport is visually striking even without an uploaded media file.
 */
export function drawSyntheticCCTVBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  cameraVariant: 'corridor' | 'perimeter' = 'corridor'
) {
  ctx.save();
  // Dark ambient base
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#0c121e');
  bgGrad.addColorStop(1, '#070a10');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  if (cameraVariant === 'corridor') {
    // 3D Corridor Perspective lines
    const vanishX = width * 0.5;
    const vanishY = height * 0.42;

    // Floor
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(vanishX, vanishY);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    // Floor tiles
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      const startX = (width / 8) * i;
      ctx.beginPath();
      ctx.moveTo(startX, height);
      ctx.lineTo(vanishX, vanishY);
      ctx.stroke();
    }
    // Transverse floor lines
    for (let d = 0.2; d <= 1; d += 0.15) {
      const y = vanishY + (height - vanishY) * (d * d);
      const span = width * d;
      const x1 = vanishX - span / 2;
      const x2 = vanishX + span / 2;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
    }

    // Ceiling lights
    for (let c = 0.2; c <= 0.9; c += 0.22) {
      const ly = vanishY - (vanishY * c * 0.7);
      const lw = 40 * c;
      ctx.fillStyle = 'rgba(224, 242, 254, 0.15)';
      ctx.fillRect(vanishX - lw / 2, ly, lw, 3);
    }
  } else {
    // Perimeter Outdoor View
    // Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.5);
    skyGrad.addColorStop(0, '#08101e');
    skyGrad.addColorStop(1, '#0e1e32');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height * 0.5);

    // Ground / Asphalt
    ctx.fillStyle = '#0a0e17';
    ctx.fillRect(0, height * 0.5, width, height * 0.5);

    // Security Gate Fence mesh lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 25) {
      ctx.beginPath();
      ctx.moveTo(x, height * 0.25);
      ctx.lineTo(x, height * 0.75);
      ctx.stroke();
    }
    // Security Floodlight cone
    const coneGrad = ctx.createRadialGradient(width * 0.8, height * 0.15, 10, width * 0.6, height * 0.6, 300);
    coneGrad.addColorStop(0, 'rgba(254, 240, 138, 0.12)');
    coneGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(width * 0.8, height * 0.15);
    ctx.lineTo(width * 0.2, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  // Authentic CCTV sensor noise & grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
  for (let n = 0; n < 80; n++) {
    const rx = (Math.sin(n * 93 + time * 10) * 0.5 + 0.5) * width;
    const ry = (Math.cos(n * 47 + time * 10) * 0.5 + 0.5) * height;
    ctx.fillRect(rx, ry, 2, 2);
  }

  ctx.restore();
}
