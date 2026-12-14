import QRCode from 'qrcode';
import type { AtmosphereMode, GitForgeProfile, RpgStats } from '../types/github';
import { formatCompactNumber } from './languages';

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function loadImageWithCors(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

const ATMOSPHERE_NAMES: Record<AtmosphereMode, string> = {
  'studio-model': 'STUDIO MODEL // INDUSTRIAL DESIGN',
  'tactical-cad': 'TACTICAL CAD // RADAR TELEMETRY',
  'cyber-night': 'CYBER-NIGHT // NEON',
  'mars-sunset': 'MARS-SUNSET // ATMOSPHERIC',
  'matrix-wireframe': 'MATRIX // WIREFRAME',
};

/**
 * Viral / Share Cinematic Frame Export:
 * Captures the clean high-res WebGL render (preserveDrawingBuffer: true) and
 * composes an editorial Awwwards-grade frame with developer identity, RPG class,
 * stats, and a real scannable QR code linking to their GitHub profile.
 */
export async function downloadCinematicFrame(
  webglCanvas: HTMLCanvasElement | null,
  profile: GitForgeProfile,
  rpg: RpgStats,
  atmosphere: AtmosphereMode
): Promise<boolean> {
  if (!webglCanvas) return false;

  const srcW = Math.max(1280, webglCanvas.width);
  const srcH = Math.max(720, webglCanvas.height);

  // Editorial matte frame padding
  const framePad = Math.round(Math.min(srcW, srcH) * 0.045);
  const footerH = Math.round(Math.max(132, srcH * 0.14));
  const outW = srcW + framePad * 2;
  const outH = srcH + framePad + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Deep obsidian editorial surround
  ctx.fillStyle = '#04060c';
  ctx.fillRect(0, 0, outW, outH);

  // Subtle ambient glow behind the viewport
  const glow = ctx.createRadialGradient(
    outW * 0.5,
    framePad + srcH * 0.5,
    srcW * 0.1,
    outW * 0.5,
    framePad + srcH * 0.5,
    srcW * 0.72
  );
  glow.addColorStop(0, `${rpg.primaryColor}22`);
  glow.addColorStop(1, 'rgba(4, 6, 12, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, outW, outH);

  // Draw crisp 3D WebGL scene into clipped viewport
  const viewX = framePad;
  const viewY = framePad;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(viewX, viewY, srcW, srcH, 16);
  ctx.clip();
  ctx.drawImage(webglCanvas, viewX, viewY, srcW, srcH);

  // Subtle top & bottom gradient vignettes inside the frame
  const topVig = ctx.createLinearGradient(0, viewY, 0, viewY + 120);
  topVig.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
  topVig.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topVig;
  ctx.fillRect(viewX, viewY, srcW, 120);

  const botVig = ctx.createLinearGradient(0, viewY + srcH - 120, 0, viewY + srcH);
  botVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  botVig.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
  ctx.fillStyle = botVig;
  ctx.fillRect(viewX, viewY + srcH - 120, srcW, 120);

  // Editorial overlay header inside viewport
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = '700 16px Orbitron, sans-serif';
  ctx.fillText('GITFORGE 3D', viewX + 26, viewY + 38);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillText(`// ${ATMOSPHERE_NAMES[atmosphere]}`, viewX + 168, viewY + 37);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.fillText(
    `${profile.repos.length} TOWERS  •  ${rpg.topLanguage.toUpperCase()}  •  ${srcW}×${srcH}`,
    viewX + srcW - 26,
    viewY + 37
  );
  ctx.textAlign = 'left';

  // Subtle registration crosshairs in corners
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  const mark = 10;
  [
    [viewX + 16, viewY + srcH - 16],
    [viewX + srcW - 16, viewY + srcH - 16],
  ].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(cx - mark / 2, cy);
    ctx.lineTo(cx + mark / 2, cy);
    ctx.moveTo(cx, cy - mark / 2);
    ctx.lineTo(cx, cy + mark / 2);
    ctx.stroke();
  });
  ctx.restore();

  // Ultra-thin 1px glass hairline border around 3D render
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(viewX, viewY, srcW, srcH, 16);
  ctx.stroke();

  // === EDITORIAL FOOTER BAR ===
  const footerTop = viewY + srcH + 18;
  const centerY = footerTop + (footerH - 36) / 2;

  // Avatar with thin neon halo
  const avR = 34;
  const avX = viewX + avR + 6;
  const avY = centerY;

  ctx.save();
  ctx.strokeStyle = rpg.primaryColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(avX, avY, avR + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const avatarImg = await loadImageWithCors(profile.user.avatar_url);
  ctx.save();
  ctx.beginPath();
  ctx.arc(avX, avY, avR, 0, Math.PI * 2);
  ctx.clip();
  if (avatarImg) {
    ctx.drawImage(avatarImg, avX - avR, avY - avR, avR * 2, avR * 2);
  } else {
    ctx.fillStyle = '#111827';
    ctx.fillRect(avX - avR, avY - avR, avR * 2, avR * 2);
    ctx.fillStyle = rpg.primaryColor;
    ctx.font = '700 24px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(profile.user.login.slice(0, 2).toUpperCase(), avX, avY + 9);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  // Developer Identity & RPG Class
  const textX = avX + avR + 24;
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px Orbitron, sans-serif';
  ctx.fillText(profile.user.name.slice(0, 24), textX, centerY - 12);

  ctx.fillStyle = rpg.primaryColor;
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(
    `@${profile.user.login}   •   ${rpg.characterClass.toUpperCase()} (${rpg.classTitleEn})   •   LVL ${rpg.level}`,
    textX,
    centerY + 14
  );

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText(
    `★ ${formatCompactNumber(rpg.totalStars)} STARS   /   ${formatCompactNumber(rpg.estimatedCommits)} COMMITS   /   ${formatCompactNumber(profile.user.followers)} FOLLOWERS   /   ${rpg.rarity}`,
    textX,
    centerY + 38
  );

  // Scannable QR Code + URL block on bottom right
  const qrSize = 86;
  const qrX = viewX + srcW - qrSize - 4;
  const qrY = centerY - qrSize / 2;

  try {
    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, profile.user.html_url || `https://github.com/${profile.user.login}`, {
      width: qrSize,
      margin: 1,
      color: {
        dark: '#ffffff',
        light: '#090d16',
      },
    });
    ctx.save();
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12, 10);
    ctx.fill();
    ctx.stroke();
    ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);
    ctx.restore();
  } catch {
    // Graceful fallback if QR generation ever fails
  }

  // URL label right next to QR
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText(`github.com/${profile.user.login}`, qrX - 20, centerY - 4);
  ctx.fillStyle = '#64748b';
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillText('SCAN QR TO OPEN PROFILE', qrX - 20, centerY + 16);
  ctx.textAlign = 'left';

  const dataUrl = canvas.toDataURL('image/png');
  triggerDownload(dataUrl, `gitforge-3d-${profile.user.login}-cinematic.png`);
  return true;
}

/**
 * Renders a crisp, high-resolution Holographic RPG Developer Card onto an HTML5 Canvas
 * and exports it as PNG via canvas.toDataURL('image/png').
 */
export async function downloadDeveloperCardPng(
  profile: GitForgeProfile,
  rpg: RpgStats,
  atmosphere: AtmosphereMode = 'studio-model'
): Promise<void> {
  const W = 900;
  const H = 1240;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (atmosphere === 'studio-model') {
    // Tactile Braun / Teenage Engineering Punch-Card PNG Export
    ctx.fillStyle = '#F7F8FA';
    ctx.fillRect(0, 0, W, H);

    // Top calibration stripe
    ctx.fillStyle = '#FF4D00';
    ctx.fillRect(0, 0, 140, 18);
    ctx.fillStyle = '#0055FF';
    ctx.fillRect(140, 0, 80, 18);
    ctx.fillStyle = '#F5B800';
    ctx.fillRect(220, 0, 60, 18);
    ctx.fillStyle = '#1C1E21';
    ctx.fillRect(280, 0, W - 280, 18);

    // Left perforated punch-card strip
    ctx.fillStyle = '#ECEFF3';
    ctx.fillRect(0, 18, 76, H - 18);
    ctx.strokeStyle = 'rgba(28, 30, 33, 0.18)';
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(76, 18);
    ctx.lineTo(76, H);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 9; i++) {
      const hy = 95 + i * 130;
      ctx.fillStyle = '#DFE2E6';
      ctx.strokeStyle = 'rgba(28, 30, 33, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(38, hy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const leftX = 120;
    const rightX = W - 56;
    const contentW = rightX - leftX;

    // Header
    ctx.fillStyle = '#646C77';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText('GITFORGE 3D // TECHNICAL PASSPORT', leftX, 92);

    ctx.fillStyle = '#1C1E21';
    ctx.beginPath();
    ctx.roundRect(rightX - 150, 62, 150, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '700 17px "JetBrains Mono", monospace';
    ctx.fillText(rpg.rarity, rightX - 75, 88);
    ctx.textAlign = 'left';

    ctx.strokeStyle = 'rgba(28, 30, 33, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(leftX, 122);
    ctx.lineTo(rightX, 122);
    ctx.stroke();

    // Avatar
    const avSize = 152;
    const avY = 160;
    const img = await loadImageWithCors(profile.user.avatar_url);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(leftX, avY, avSize, avSize, 18);
    ctx.clip();
    if (img) {
      ctx.drawImage(img, leftX, avY, avSize, avSize);
    } else {
      ctx.fillStyle = '#E6E9EE';
      ctx.fillRect(leftX, avY, avSize, avSize);
      ctx.fillStyle = '#1C1E21';
      ctx.font = '700 52px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(profile.user.login.slice(0, 2).toUpperCase(), leftX + avSize / 2, avY + 95);
      ctx.textAlign = 'left';
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(28, 30, 33, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(leftX, avY, avSize, avSize, 18);
    ctx.stroke();

    // Name, Handle, LVL
    ctx.fillStyle = '#1C1E21';
    ctx.font = '800 40px "JetBrains Mono", monospace';
    ctx.fillText(profile.user.name.slice(0, 17), leftX + 184, 212);

    ctx.fillStyle = '#0055FF';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(`@${profile.user.login}`, leftX + 184, 250);

    ctx.fillStyle = '#FF4D00';
    ctx.beginPath();
    ctx.roundRect(leftX + 184, 268, 134, 42, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 22px "JetBrains Mono", monospace';
    ctx.fillText(`LVL ${rpg.level}`, leftX + 206, 297);

    // Class plate
    ctx.fillStyle = '#EFF1F4';
    ctx.strokeStyle = 'rgba(28, 30, 33, 0.15)';
    ctx.beginPath();
    ctx.roundRect(leftX, 355, contentW, 132, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#646C77';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(`CLASS // ${rpg.classTitleEn}`, leftX + 26, 392);
    ctx.fillStyle = '#1C1E21';
    ctx.font = '800 32px "JetBrains Mono", monospace';
    ctx.fillText(rpg.characterClass, leftX + 26, 434);
    ctx.fillStyle = '#4B5563';
    ctx.font = '400 18px Inter, sans-serif';
    ctx.fillText(rpg.classDescription.slice(0, 58), leftX + 26, 466);

    // 4 Braun Meters
    const bars = [
      { label: 'АРХИТЕКТУРА [ARC]', value: rpg.stats.architecture, color: '#0055FF' },
      { label: 'ПОПУЛЯРНОСТЬ [POP]', value: rpg.stats.popularity, color: '#FF4D00' },
      { label: 'СКОРОСТЬ [VEL]', value: rpg.stats.speed, color: '#F5B800' },
      { label: 'МУЛЬТИЯЗЫЧНОСТЬ [PLG]', value: rpg.stats.polyglot, color: '#1C1E21' },
    ];
    bars.forEach((bar, i) => {
      const by = 560 + i * 112;
      ctx.fillStyle = '#1C1E21';
      ctx.font = '700 19px "JetBrains Mono", monospace';
      ctx.fillText(bar.label, leftX, by);
      ctx.textAlign = 'right';
      ctx.fillText(`${bar.value} / 100`, rightX, by);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#E6E9EE';
      ctx.strokeStyle = 'rgba(28, 30, 33, 0.15)';
      ctx.beginPath();
      ctx.roundRect(leftX, by + 16, contentW, 26, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = bar.color;
      ctx.beginPath();
      ctx.roundRect(leftX, by + 16, Math.max(20, (contentW * bar.value) / 100), 26, 6);
      ctx.fill();
    });

    // Bottom Barcode Strip
    ctx.strokeStyle = 'rgba(28, 30, 33, 0.18)';
    ctx.beginPath();
    ctx.moveTo(leftX, 1050);
    ctx.lineTo(rightX, 1050);
    ctx.stroke();

    ctx.fillStyle = '#646C77';
    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.fillText(`★ ${formatCompactNumber(rpg.totalStars)} STARS  /  ${formatCompactNumber(rpg.estimatedCommits)} COMMITS`, leftX, 1110);
    ctx.fillText(`github.com/${profile.user.login}`, leftX, 1142);

    // Draw crisp barcode bars on bottom-right
    let bx = rightX - 240;
    for (let i = 0; i < 40; i++) {
      const ch = profile.user.login.charCodeAt(i % profile.user.login.length) + i * 19;
      const bw = ch % 5 === 0 ? 5 : ch % 3 === 0 ? 3 : 1.5;
      ctx.fillStyle = '#1C1E21';
      ctx.fillRect(bx, 1084, bw, 66);
      bx += bw + (ch % 4 === 0 ? 3.5 : 2.2);
      if (bx > rightX - 6) break;
    }

    const dataUrl = canvas.toDataURL('image/png');
    triggerDownload(dataUrl, `gitforge-3d-${profile.user.login}-studio-passport.png`);
    return;
  }

  const outerGrad = ctx.createLinearGradient(0, 0, W, H);
  outerGrad.addColorStop(0, '#03050a');
  outerGrad.addColorStop(0.5, '#090e1c');
  outerGrad.addColorStop(1, '#080614');
  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, W, H);

  const holoGrad = ctx.createLinearGradient(0, 0, W, H);
  holoGrad.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
  holoGrad.addColorStop(0.4, 'rgba(168, 85, 247, 0.1)');
  holoGrad.addColorStop(0.75, 'rgba(250, 204, 21, 0.06)');
  holoGrad.addColorStop(1, 'rgba(56, 189, 248, 0.16)');
  ctx.fillStyle = holoGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < W; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 0; gy < H; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  const borderGrad = ctx.createLinearGradient(36, 36, W - 36, H - 36);
  borderGrad.addColorStop(0, rpg.primaryColor);
  borderGrad.addColorStop(0.5, rpg.secondaryColor);
  borderGrad.addColorStop(1, '#22d3ee');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(36, 36, W - 72, H - 72, 34);
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 20px Orbitron, sans-serif';
  ctx.fillText('GITFORGE 3D // DEVELOPER PASSPORT', 80, 108);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.strokeStyle = rpg.primaryColor;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(W - 250, 74, 170, 44, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(rpg.rarity, W - 165, 102);
  ctx.textAlign = 'left';

  const avX = 180;
  const avY = 250;
  const avR = 86;

  ctx.save();
  ctx.strokeStyle = rpg.primaryColor;
  ctx.lineWidth = 5;
  ctx.shadowColor = rpg.primaryColor;
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(avX, avY, avR + 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const img = await loadImageWithCors(profile.user.avatar_url);
  ctx.save();
  ctx.beginPath();
  ctx.arc(avX, avY, avR, 0, Math.PI * 2);
  ctx.clip();
  if (img) {
    ctx.drawImage(img, avX - avR, avY - avR, avR * 2, avR * 2);
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(avX - avR, avY - avR, avR * 2, avR * 2);
    ctx.fillStyle = rpg.primaryColor;
    ctx.font = '700 58px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(profile.user.login.slice(0, 2).toUpperCase(), avX, avY + 20);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 42px Orbitron, sans-serif';
  ctx.fillText(profile.user.name.slice(0, 18), 305, 224);

  ctx.fillStyle = rpg.primaryColor;
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(`@${profile.user.login}`, 305, 264);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(305, 286, 170, 52, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 24px Orbitron, sans-serif';
  ctx.fillText(`LVL ${rpg.level}`, 328, 321);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(80, 390, W - 160, 145, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = rpg.primaryColor;
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText(`КЛАСС ПЕРСОНАЖА  •  ${rpg.classTitleEn}`, 112, 430);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px Orbitron, sans-serif';
  ctx.fillText(rpg.characterClass, 112, 476);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 19px Inter, sans-serif';
  ctx.fillText(rpg.classDescription.slice(0, 62), 112, 512);

  const metrics = [
    { label: 'ЗВЁЗДЫ', value: formatCompactNumber(rpg.totalStars) },
    { label: 'КОММИТЫ', value: formatCompactNumber(rpg.estimatedCommits) },
    { label: 'ФОЛЛОВЕРЫ', value: formatCompactNumber(profile.user.followers) },
  ];
  metrics.forEach((m, i) => {
    const mx = 80 + i * 255;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.roundRect(mx, 565, 230, 102, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText(m.label, mx + 24, 602);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px Orbitron, sans-serif';
    ctx.fillText(m.value, mx + 24, 646);
  });

  const bars = [
    { label: 'АРХИТЕКТУРА', value: rpg.stats.architecture, color: '#38bdf8' },
    { label: 'ПОПУЛЯРНОСТЬ', value: rpg.stats.popularity, color: '#facc15' },
    { label: 'СКОРОСТЬ', value: rpg.stats.speed, color: '#34d399' },
    { label: 'МУЛЬТИЯЗЫЧНОСТЬ', value: rpg.stats.polyglot, color: '#c084fc' },
  ];

  bars.forEach((bar, i) => {
    const by = 716 + i * 96;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 19px "JetBrains Mono", monospace';
    ctx.fillText(bar.label, 84, by);

    ctx.fillStyle = bar.color;
    ctx.textAlign = 'right';
    ctx.font = '800 22px Orbitron, sans-serif';
    ctx.fillText(`${bar.value} / 100`, W - 84, by);
    ctx.textAlign = 'left';

    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.beginPath();
    ctx.roundRect(84, by + 16, W - 168, 22, 11);
    ctx.fill();

    const fillW = Math.max(24, ((W - 168) * bar.value) / 100);
    const barGrad = ctx.createLinearGradient(84, 0, 84 + fillW, 0);
    barGrad.addColorStop(0, bar.color);
    barGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(84, by + 16, fillW, 22, 11);
    ctx.fill();
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  const stackLine = `СТЕК: ${rpg.uniqueLanguages.slice(0, 5).join('  •  ') || 'MULTI'}`;
  ctx.fillText(stackLine, 84, 1148);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.textAlign = 'right';
  ctx.fillText(`github.com/${profile.user.login}`, W - 84, 1148);
  ctx.textAlign = 'left';

  const dataUrl = canvas.toDataURL('image/png');
  triggerDownload(dataUrl, `gitforge-3d-${profile.user.login}-passport.png`);
}
