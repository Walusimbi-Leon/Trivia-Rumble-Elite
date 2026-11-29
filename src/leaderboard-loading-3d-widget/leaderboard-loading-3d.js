import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const _vec2 = new THREE.Vector2();
const _targetScale = new THREE.Vector3();

export const LEADERBOARD_LOADING_MOTION_MODES = ['stream', 'scan', 'pulse', 'orbit', 'tilt'];

const DEFAULT_PLAYERS = [
  { rank: 137, name: 'Zephyr_X', badge: 'Z', platform: 'globe', score: '1,074', avatarType: 'portraitA', color: '#3b82f6' },
  { rank: 138, name: 'Aetheris', badge: 'A', platform: 'discord', score: '1,056', avatarType: 'portraitD', color: '#6366f1' },
  { rank: 139, name: 'Nova_Pulse', badge: 'N', platform: 'discord', score: '1,038', avatarType: 'letter', color: '#3b82f6' },
  { rank: 140, name: 'Kairo_77', badge: 'K', platform: 'globe', score: '1,019', avatarType: 'portraitA', color: '#6366f1' },
  { rank: 141, name: 'Vespera', badge: 'V', platform: 'discord', score: '1,011', avatarType: 'portraitB', color: '#0ea5e9' },
  { rank: 142, name: 'Guest 128', badge: 'G', platform: 'globe', score: '1,004', avatarType: 'letter', color: '#3b82f6' },
  { rank: 143, name: 'Ellie', badge: 'E', platform: 'discord', score: '1,002', avatarType: 'portraitC', color: '#38bdf8' },
  { rank: 144, name: 'Stoic_Swan (kov)', badge: 'S', platform: 'discord', score: '971', avatarType: 'portraitD', color: '#818cf8' },
  { rank: 145, name: 'TUGRN_eoreilly', badge: 'T', platform: 'discord', score: '956', avatarType: 'portraitE', color: '#22d3ee' },
  { rank: 146, name: 'Audrey2', badge: 'A', platform: 'discord', score: '951', avatarType: 'portraitF', color: '#f43f5e' },
  { rank: 147, name: 'Winter', badge: 'G', platform: 'globe', score: '916', avatarType: 'letter', color: '#3b82f6' },
  { rank: 148, name: 'Guest 497', badge: 'W', platform: 'discord', score: '971', avatarType: 'letter', color: '#3b82f6' },
  { rank: 149, name: 'Cipher_Zero', badge: 'C', platform: 'globe', score: '892', avatarType: 'portraitB', color: '#0ea5e9' },
  { rank: 150, name: 'LunaVex', badge: 'L', platform: 'discord', score: '884', avatarType: 'portraitC', color: '#a855f7' },
  { rank: 151, name: 'OrionPrime', badge: 'O', platform: 'globe', score: '870', avatarType: 'portraitE', color: '#0ea5e9' },
  { rank: 152, name: 'Mira_K', badge: 'M', platform: 'discord', score: '858', avatarType: 'portraitF', color: '#ec4899' },
  { rank: 153, name: 'Guest 812', badge: 'G', platform: 'globe', score: '842', avatarType: 'letter', color: '#3b82f6' },
  { rank: 154, name: 'SorenVolt', badge: 'S', platform: 'discord', score: '829', avatarType: 'portraitA', color: '#6366f1' },
  { rank: 155, name: 'EchoDrift', badge: 'E', platform: 'globe', score: '815', avatarType: 'portraitB', color: '#38bdf8' },
];

const LIST_TOP = 108;
const LIST_BOTTOM = 698;
const ROW_H = 72;
const ROW_GAP = 10;
const ROW_PITCH = ROW_H + ROW_GAP;

function getMaxScroll(players) {
  const count = Array.isArray(players) ? players.length : 0;
  const contentH = Math.max(0, count * ROW_PITCH - ROW_GAP + 12);
  return Math.max(0, contentH - (LIST_BOTTOM - LIST_TOP));
}

function detectSoftwareWebGL() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createRoundedRectShape(width, height, radius) {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createRoundedRectFrameShape(outerW, outerH, innerW, innerH, outerR, innerR) {
  const outer = createRoundedRectShape(outerW, outerH, outerR);
  const hw = innerW / 2;
  const hh = innerH / 2;
  const r = Math.min(innerR, hw * 0.45, hh * 0.45);
  const hole = new THREE.Path();
  hole.moveTo(-hw + r, -hh);
  hole.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
  hole.lineTo(-hw, hh - r);
  hole.quadraticCurveTo(-hw, hh, -hw + r, hh);
  hole.lineTo(hw - r, hh);
  hole.quadraticCurveTo(hw, hh, hw, hh - r);
  hole.lineTo(hw, -hh + r);
  hole.quadraticCurveTo(hw, -hh, hw - r, -hh);
  hole.lineTo(-hw + r, -hh);
  outer.holes.push(hole);
  return outer;
}

function createRoundedPerimeterCurve(w, h, r, segmentsPerCorner = 6) {
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw * 0.4, hh * 0.4);
  const pts = [];
  const corners = [
    { cx: hw - cr, cy: hh - cr, a0: 0, a1: Math.PI / 2 },
    { cx: -hw + cr, cy: hh - cr, a0: Math.PI / 2, a1: Math.PI },
    { cx: -hw + cr, cy: -hh + cr, a0: Math.PI, a1: Math.PI * 1.5 },
    { cx: hw - cr, cy: -hh + cr, a0: Math.PI * 1.5, a1: Math.PI * 2 },
  ];
  corners.forEach((c) => {
    for (let i = 0; i <= segmentsPerCorner; i++) {
      const a = c.a0 + ((c.a1 - c.a0) * i) / segmentsPerCorner;
      pts.push(new THREE.Vector3(c.cx + Math.cos(a) * cr, c.cy + Math.sin(a) * cr, 0));
    }
  });
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.15);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawStar(ctx, cx, cy, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawDiscordGlyph(ctx, cx, cy, size) {
  drawRoundedRect(ctx, cx - size, cy - size * 0.78, size * 2, size * 1.56, size * 0.42);
  ctx.fillStyle = '#5865f2';
  ctx.fill();

  ctx.fillStyle = '#e0e7ff';
  ctx.beginPath();
  ctx.arc(cx - size * 0.34, cy + size * 0.04, size * 0.22, 0, Math.PI * 2);
  ctx.arc(cx + size * 0.34, cy + size * 0.04, size * 0.22, 0, Math.PI * 2);
  ctx.fill();
}

function drawGlobeGlyph(ctx, cx, cy, r) {
  ctx.save();
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.48, r, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx - r * 0.86, cy - r * 0.45);
  ctx.lineTo(cx + r * 0.86, cy - r * 0.45);
  ctx.moveTo(cx - r * 0.86, cy + r * 0.45);
  ctx.lineTo(cx + r * 0.86, cy + r * 0.45);
  ctx.stroke();
  ctx.restore();
}

/**
 * Pre-renders crisp stylized portrait avatar sprites once at startup for fast 60fps CanvasTexture blitting.
 */
function createAvatarSpriteBank() {
  const bank = {};
  const specs = [
    { key: 'portraitA', bg1: '#1d4ed8', bg2: '#312e81', hair: '#0f172a', skin: '#fde68a', shirt: '#38bdf8' },
    { key: 'portraitB', bg1: '#0284c7', bg2: '#1e1b4b', hair: '#7c2d12', skin: '#fed7aa', shirt: '#a855f7' },
    { key: 'portraitC', bg1: '#0e7490', bg2: '#0f172a', hair: '#1e293b', skin: '#fef3c7', shirt: '#60a5fa' },
    { key: 'portraitD', bg1: '#3730a3', bg2: '#0f172a', hair: '#78350f', skin: '#fde68a', shirt: '#f8fafc' },
    { key: 'portraitE', bg1: '#0f766e', bg2: '#0f172a', hair: '#020617', skin: '#cbd5e1', shirt: '#22c55e' },
    { key: 'portraitF', bg1: '#9f1239', bg2: '#1e1b4b', hair: '#7f1d1d', skin: '#fed7aa', shirt: '#38bdf8' },
  ];

  specs.forEach((sp) => {
    const c = document.createElement('canvas');
    c.width = 72;
    c.height = 72;
    const g = c.getContext('2d');

    g.save();
    g.beginPath();
    g.arc(36, 36, 34, 0, Math.PI * 2);
    g.clip();

    const grad = g.createLinearGradient(0, 0, 72, 72);
    grad.addColorStop(0, sp.bg1);
    grad.addColorStop(1, sp.bg2);
    g.fillStyle = grad;
    g.fillRect(0, 0, 72, 72);

    // Shoulders
    g.fillStyle = sp.shirt;
    g.beginPath();
    g.ellipse(36, 68, 22, 16, 0, 0, Math.PI * 2);
    g.fill();

    // Hair backdrop
    g.fillStyle = sp.hair;
    g.beginPath();
    g.arc(36, 30, 17, 0, Math.PI * 2);
    g.fill();

    // Face
    g.fillStyle = sp.skin;
    g.beginPath();
    g.arc(36, 31, 13, 0, Math.PI * 2);
    g.fill();

    // Hair fringe
    g.fillStyle = sp.hair;
    g.beginPath();
    g.arc(36, 25, 14, Math.PI, Math.PI * 2);
    g.fill();

    // Specular rim
    g.strokeStyle = 'rgba(186, 230, 253, 0.7)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(36, 36, 33, 0, Math.PI * 2);
    g.stroke();
    g.restore();

    bank[sp.key] = c;
  });

  return bank;
}

/**
 * Draws the living holographic Leaderboard screen texture.
 */
function renderLeaderboardCanvas(canvas, state, anim, avatarBank) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);

  // Translucent dark-navy cyber glass gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, 'rgba(9, 17, 36, 0.96)');
  bg.addColorStop(0.5, 'rgba(7, 13, 28, 0.94)');
  bg.addColorStop(1, 'rgba(15, 16, 40, 0.96)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle top cyan + right violet holographic bloom inside screen
  const topBloom = ctx.createRadialGradient(w * 0.25, 40, 10, w * 0.35, 60, w * 0.6);
  topBloom.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
  topBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topBloom;
  ctx.fillRect(0, 0, w, h);

  const rightBloom = ctx.createRadialGradient(w * 0.92, h * 0.45, 10, w * 0.92, h * 0.45, w * 0.4);
  rightBloom.addColorStop(0, 'rgba(168, 85, 247, 0.14)');
  rightBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rightBloom;
  ctx.fillRect(0, 0, w, h);

  // ---------------- HEADER ----------------
  const padX = 48;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '700 44px "Outfit", "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
  ctx.shadowBlur = 12;
  ctx.fillText(state.title || 'Leaderboard', padX, 52);
  ctx.shadowBlur = 0;

  // Top-right player count + prominent "1 live" badge (no "Loading Leaderboard" text)
  ctx.textAlign = 'right';
  const liveText = state.liveLabel || '1 live';
  ctx.font = '800 38px "Outfit", "Inter", system-ui, sans-serif';
  const liveW = ctx.measureText(liveText).width;
  ctx.save();
  ctx.fillStyle = '#4ade80';
  ctx.shadowColor = 'rgba(74, 222, 128, 0.55)';
  ctx.shadowBlur = 12;
  ctx.fillText(liveText, w - padX, 50);
  ctx.restore();

  const dotX = w - padX - liveW - 22;
  const dotPulse = 0.65 + 0.35 * Math.sin(anim.phase * 4.5);
  ctx.save();
  ctx.beginPath();
  ctx.arc(dotX, 50, 9.5, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(74, 222, 128, ${dotPulse.toFixed(2)})`;
  ctx.shadowColor = 'rgba(74, 222, 128, 0.85)';
  ctx.shadowBlur = 14;
  ctx.fill();
  ctx.restore();

  ctx.font = '500 24px "Inter", system-ui, sans-serif';
  const prefixText = `${state.playersLabel || '2,006 players'}  •  `;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(prefixText, dotX - 18, 51);

  // Header glowing cyan divider line (acts as subtle loading progress line when progress != null)
  const headerLineY = 92;
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(padX - 10, headerLineY);
  ctx.lineTo(w - padX + 10, headerLineY);
  ctx.stroke();

  // Animated cyan loading scanner along header divider
  const lineSpan = w - (padX - 10) * 2;
  if (typeof state.progress === 'number') {
    const pct = Math.max(0, Math.min(100, state.progress)) / 100;
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(padX - 10, headerLineY);
    ctx.lineTo(padX - 10 + lineSpan * pct, headerLineY);
    ctx.stroke();
  } else {
    const sweepX = padX - 10 + ((anim.phase * 0.35) % 1) * lineSpan;
    const sweepGrad = ctx.createLinearGradient(sweepX - 110, 0, sweepX + 110, 0);
    sweepGrad.addColorStop(0, 'rgba(103, 232, 249, 0)');
    sweepGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.95)');
    sweepGrad.addColorStop(1, 'rgba(103, 232, 249, 0)');
    ctx.strokeStyle = sweepGrad;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(Math.max(padX - 10, sweepX - 110), headerLineY);
    ctx.lineTo(Math.min(w - padX + 10, sweepX + 110), headerLineY);
    ctx.stroke();
  }

  // ---------------- MANUALLY SCROLLABLE LEADERBOARD ROWS ----------------
  const listTop = LIST_TOP;
  const listBottom = LIST_BOTTOM;
  const rowH = ROW_H;
  const pitch = ROW_PITCH;
  const players = state.players;
  const maxScroll = getMaxScroll(players);
  const scrollPx = Math.max(0, Math.min(maxScroll, anim.scrollOffset));

  // Subtle right-side vertical scrollbar track rail
  const trackX = w - padX + 4;
  drawRoundedRect(ctx, trackX - 5, listTop + 10, 10, listBottom - listTop - 20, 5);
  ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.rect(padX - 14, listTop, w - padX * 2 + 2, listBottom - listTop);
  ctx.clip();

  const startIdx = Math.max(0, Math.floor(scrollPx / pitch));
  const visibleRows = Math.ceil((listBottom - listTop) / pitch) + 2;

  for (let i = 0; i < visibleRows; i++) {
    const idx = startIdx + i;
    if (idx >= players.length) break;
    const p = players[idx];
    const y = listTop + idx * pitch - scrollPx + 4;
    if (y + rowH < listTop || y > listBottom) continue;

    const rowX = padX - 4;
    const rowW = w - padX * 2 - 20;

    const isOffline = Boolean(p.isOffline);
    const isMe = Boolean(p.isMe);
    const numRank = Number(p.rank);
    const isFirst = numRank === 1;

    ctx.save();
    if (isOffline) {
      ctx.globalAlpha = 0.48;
    }

    // Glass row pill
    drawRoundedRect(ctx, rowX, y, rowW, rowH, rowH / 2);
    const pillGrad = ctx.createLinearGradient(rowX, y, rowX + rowW, y);
    if (isMe) {
      pillGrad.addColorStop(0, 'rgba(124, 92, 255, 0.44)');
      pillGrad.addColorStop(0.55, 'rgba(91, 67, 214, 0.30)');
      pillGrad.addColorStop(1, 'rgba(56, 189, 248, 0.24)');
    } else if (isFirst) {
      pillGrad.addColorStop(0, 'rgba(255, 209, 102, 0.22)');
      pillGrad.addColorStop(0.65, 'rgba(30, 41, 59, 0.48)');
      pillGrad.addColorStop(1, 'rgba(71, 61, 46, 0.44)');
    } else {
      pillGrad.addColorStop(0, 'rgba(30, 41, 59, 0.62)');
      pillGrad.addColorStop(0.55, 'rgba(30, 41, 59, 0.42)');
      pillGrad.addColorStop(1, 'rgba(71, 61, 46, 0.42)');
    }
    ctx.fillStyle = pillGrad;
    ctx.fill();

    ctx.strokeStyle = isMe
      ? 'rgba(167, 139, 250, 0.95)'
      : isFirst
      ? 'rgba(251, 191, 36, 0.6)'
      : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = isMe ? 3 : 2;
    ctx.stroke();

    const midY = y + rowH / 2;

    // Rank pill circle (#1 gold, #2 silver, #3 bronze, others slate)
    ctx.beginPath();
    ctx.arc(rowX + 38, midY, 26, 0, Math.PI * 2);
    if (numRank === 1) {
      const gold = ctx.createLinearGradient(rowX + 12, midY - 26, rowX + 64, midY + 26);
      gold.addColorStop(0, '#ffe08a');
      gold.addColorStop(0.5, '#ffb347');
      gold.addColorStop(1, '#e8921e');
      ctx.fillStyle = gold;
      ctx.fill();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
    } else if (numRank === 2) {
      const silver = ctx.createLinearGradient(rowX + 12, midY - 26, rowX + 64, midY + 26);
      silver.addColorStop(0, '#f0f0f6');
      silver.addColorStop(1, '#9a9aac');
      ctx.fillStyle = silver;
      ctx.fill();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    } else if (numRank === 3) {
      const bronze = ctx.createLinearGradient(rowX + 12, midY - 26, rowX + 64, midY + 26);
      bronze.addColorStop(0, '#f2b98d');
      bronze.addColorStop(1, '#b06a2c');
      ctx.fillStyle = bronze;
      ctx.fill();
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.85)';
    } else {
      ctx.fillStyle = 'rgba(51, 65, 85, 0.88)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
    }
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = numRank >= 1000
      ? '700 18px "Outfit", "Inter", system-ui, sans-serif'
      : numRank >= 100
      ? '700 20px "Outfit", "Inter", system-ui, sans-serif'
      : '700 23px "Outfit", "Inter", system-ui, sans-serif';
    ctx.fillStyle = numRank === 1
      ? '#5c2d00'
      : numRank === 2
      ? '#27273a'
      : numRank === 3
      ? '#431407'
      : '#e2e8f0';
    ctx.fillText(String(p.rank), rowX + 38, midY + 1);

    // Avatar badge or stylized portrait
    const avX = rowX + 108;
    const sprite = p.avatarType !== 'letter' ? avatarBank[p.avatarType] : null;
    if (sprite) {
      ctx.drawImage(sprite, avX - 27, midY - 27, 54, 54);
    } else {
      const avGrad = ctx.createRadialGradient(avX - 6, midY - 8, 4, avX, midY, 27);
      avGrad.addColorStop(0, isMe ? '#a78bfa' : '#60a5fa');
      avGrad.addColorStop(1, p.color || (isMe ? '#7c5cff' : '#2563eb'));
      ctx.beginPath();
      ctx.arc(avX, midY, 26, 0, Math.PI * 2);
      ctx.fillStyle = avGrad;
      ctx.fill();

      ctx.font = '700 24px "Outfit", "Inter", system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(p.badge || (p.name && p.name[0]) || '?', avX, midY + 1);
    }

    // Score & Star right-aligned dynamically so long scores never collide
    const scoreStr = String(p.score ?? '0');
    ctx.font = '700 30px "Outfit", "Inter", system-ui, sans-serif';
    const scoreW = ctx.measureText(scoreStr).width;
    const scoreRightX = rowX + rowW - 24;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fde047';
    ctx.fillText(scoreStr, scoreRightX, midY + 1);

    const starX = scoreRightX - scoreW - 22;
    drawStar(ctx, starX, midY, 14, 6.4);
    const starGrad = ctx.createLinearGradient(starX, midY - 14, starX, midY + 14);
    starGrad.addColorStop(0, '#fef08a');
    starGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = starGrad;
    ctx.fill();

    // Platform badge (Discord / Globe)
    const platX = starX - 42;
    if (p.platform === 'discord') {
      drawDiscordGlyph(ctx, platX, midY, 18);
    } else {
      drawGlobeGlyph(ctx, platX, midY, 17);
    }

    // Player name (truncated cleanly before platform glyph) + YOU badge
    const nameX = rowX + 154;
    const youReserve = isMe ? 76 : 0;
    const maxNameW = Math.max(80, platX - 28 - nameX - youReserve);
    ctx.textAlign = 'left';
    ctx.font = '600 28px "Outfit", "Inter", system-ui, sans-serif';
    let displayName = String(p.name || 'Player');
    if (ctx.measureText(displayName).width > maxNameW) {
      while (displayName.length > 1 && ctx.measureText(displayName + '…').width > maxNameW) {
        displayName = displayName.slice(0, -1);
      }
      displayName += '…';
    }
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(displayName, nameX, midY + 1);

    if (isMe) {
      const measuredNameW = ctx.measureText(displayName).width;
      const badgeX = nameX + measuredNameW + 12;
      drawRoundedRect(ctx, badgeX, midY - 15, 58, 30, 8);
      ctx.fillStyle = '#7c5cff';
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = '800 18px "Outfit", "Inter", system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('YOU', badgeX + 29, midY + 1);
    }

    ctx.restore();
  }

  // Holographic loading scanline sweeping vertically through rows
  const scanNorm = (anim.phase * 0.42) % 1;
  const scanY = listTop + scanNorm * (listBottom - listTop);
  const scanGrad = ctx.createLinearGradient(0, scanY - 46, 0, scanY + 46);
  scanGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
  scanGrad.addColorStop(0.5, `rgba(103, 232, 249, ${(0.18 + anim.surge * 0.22).toFixed(2)})`);
  scanGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = scanGrad;
  ctx.fillRect(padX - 10, scanY - 46, w - padX * 2 + 12, 92);

  // Soft bottom fade inside list clip
  const fadeBot = ctx.createLinearGradient(0, listBottom - 44, 0, listBottom);
  fadeBot.addColorStop(0, 'rgba(7, 13, 28, 0)');
  fadeBot.addColorStop(1, 'rgba(7, 13, 28, 0.92)');
  ctx.fillStyle = fadeBot;
  ctx.fillRect(padX - 10, listBottom - 44, w - padX * 2 + 20, 44);

  ctx.restore();

  // ---------------- FOOTER ("Your rank: #95" + "★ 1,832 pts") ----------------
  const footerLineY = h - 84;
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.78)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(padX - 10, footerLineY);
  ctx.lineTo(w - padX + 10, footerLineY);
  ctx.stroke();

  const footerY = h - 42;
  ctx.textAlign = 'left';
  ctx.font = '600 34px "Outfit", "Inter", system-ui, sans-serif';
  const yrLabel = 'Your rank: ';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(yrLabel, padX, footerY);
  const yrW = ctx.measureText(yrLabel).width;

  ctx.fillStyle = '#fde047';
  ctx.font = '700 34px "Outfit", "Inter", system-ui, sans-serif';
  ctx.fillText(state.yourRank || '#95', padX + yrW, footerY);

  // Bottom right star + points
  ctx.textAlign = 'right';
  const ptsText = state.yourPoints || '1,832 pts';
  ctx.font = '700 34px "Outfit", "Inter", system-ui, sans-serif';
  const ptsW = ctx.measureText(ptsText).width;
  ctx.fillStyle = '#fde047';
  ctx.fillText(ptsText, w - padX, footerY);

  const footStarX = w - padX - ptsW - 26;
  drawStar(ctx, footStarX, footerY - 1, 17, 7.6);
  ctx.fillStyle = '#fde047';
  ctx.fill();
}

function createFloorGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCyberBackdropMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uSurge: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uIntensity;
      uniform float uSurge;

      void main() {
        vec2 uv = vUv;
        float t = uTime * 0.25;

        // Left cyan server-ring glow & right purple cyber rack glow
        float leftGlow = smoothstep(0.45, 0.02, length((uv - vec2(0.11, 0.28)) * vec2(1.1, 1.4)));
        float rightGlow = smoothstep(0.48, 0.04, length((uv - vec2(0.88, 0.32)) * vec2(1.1, 1.4)));
        float centerAura = smoothstep(0.75, 0.1, length((uv - vec2(0.5, 0.5)) * vec2(1.0, 1.3)));

        vec3 col = vec3(0.02, 0.035, 0.08);
        col += vec3(0.12, 0.62, 0.92) * leftGlow * (0.42 + 0.14 * sin(t * 3.0)) * uIntensity;
        col += vec3(0.55, 0.24, 0.95) * rightGlow * (0.38 + 0.12 * cos(t * 2.5)) * uIntensity;
        col += vec3(0.18, 0.52, 0.85) * centerAura * (0.22 + uSurge * 0.35);

        // Subtle cyber architectural ceiling/floor grid lines
        float gx = smoothstep(0.985, 1.0, abs(cos(uv.x * 28.0)));
        float gy = smoothstep(0.985, 1.0, abs(cos(uv.y * 18.0)));
        col += vec3(0.18, 0.55, 0.85) * (gx + gy) * 0.035;

        float vig = smoothstep(0.98, 0.18, length((uv - 0.5) * vec2(1.05, 1.25)));
        gl_FragColor = vec4(col, clamp((leftGlow + rightGlow + centerAura * 0.6 + uSurge * 0.25) * vig, 0.0, 0.85));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

function createSoundEffects(initialVolume = 0.7) {
  let ctx = null;
  let masterVolume = Math.max(0, Math.min(1, initialVolume));

  function ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, delay, duration, type = 'sine', gainAmt = 0.1, slideTo = null) {
    const audio = ensureContext();
    if (!audio || masterVolume <= 0.001) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainAmt * masterVolume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setVolume: (v) => {
      masterVolume = Math.max(0, Math.min(1, v));
    },
    playSync: () => {
      playTone(392.0, 0, 0.22, 'triangle', 0.09);
      playTone(523.25, 0.04, 0.26, 'sine', 0.09);
      playTone(659.25, 0.08, 0.34, 'sine', 0.08);
    },
    dispose: () => {
      if (ctx) ctx.close().catch(() => {});
      ctx = null;
    },
  };
}

/**
 * Living Interactive 3D Holographic Leaderboard Loading Widget.
 */
export function createLeaderboardLoading3DWidget(container, userOptions = {}) {
  if (!container) {
    throw new Error('createLeaderboardLoading3DWidget requires a valid DOM container element.');
  }

  const options = {
    title: 'Leaderboard',
    loadingText: '',
    playersLabel: '2,006 players',
    liveLabel: '1 live',
    yourRank: '#95',
    yourPoints: '1,832 pts',
    progress: null, // null = continuous live loading shimmer, or 0..100
    players: DEFAULT_PLAYERS,
    initialScrollIndex: null,
    motionMode: 'stream', // 'stream' | 'scan' | 'pulse' | 'orbit' | 'tilt'
    speed: 1.0,
    intensity: 1.0,
    background: '#050812',
    showStudioFloor: true,
    enableOrbit: true,
    enableTilt: true,
    enableSoundFeedback: true,
    masterVolume: 70,
    onScrollChange: null,
    onFooterClick: null,
    onClick: null,
    onContextLost: null,
    ...userOptions,
  };

  const state = {
    title: options.title,
    loadingText: options.loadingText,
    playersLabel: options.playersLabel,
    liveLabel: options.liveLabel,
    yourRank: options.yourRank,
    yourPoints: options.yourPoints,
    progress: options.progress,
    players: Array.isArray(options.players) && options.players.length > 0 ? options.players : DEFAULT_PLAYERS,
  };

  let motionMode = LEADERBOARD_LOADING_MOTION_MODES.includes(options.motionMode)
    ? options.motionMode
    : 'stream';
  let speed = Math.max(0.25, Math.min(2.5, Number(options.speed) || 1.0));
  let intensity = Math.max(0.25, Math.min(2.2, Number(options.intensity) || 1.0));
  let audioEnabled = Boolean(options.enableSoundFeedback);

  const sound = createSoundEffects((options.masterVolume ?? 70) / 100);
  const disposables = [];
  const isSoftwareGl = detectSoftwareWebGL();

  const width = container.clientWidth || 640;
  const height = container.clientHeight || 380;

  const scene = new THREE.Scene();
  const isTransparentBg = !options.background || options.background === 'transparent';
  if (!isTransparentBg) {
    scene.background = new THREE.Color(options.background);
    scene.fog = new THREE.FogExp2(options.background, 0.036);
  }

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 90);
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(34 * 0.5));
  const getFittedZ = (aspect) => {
    const safeAspect = Math.max(0.32, aspect || 1);
    const padH = options.enableOrbit ? 3.55 : 3.22;
    const padW = options.enableOrbit ? 5.45 : 4.92;
    const zForHeight = (padH / 2) / tanHalfFov;
    const zForWidth = (padW / 2) / (tanHalfFov * safeAspect);
    return Math.max(options.enableOrbit ? 6.2 : 4.6, zForHeight, zForWidth);
  };
  let currentAspect = width / Math.max(1, height);
  const DEFAULT_CAM_POS = new THREE.Vector3(
    !options.enableOrbit || currentAspect < 0.85 ? 0 : -0.32,
    options.enableOrbit ? 0.1 : 0.04,
    getFittedZ(currentAspect),
  );
  const DEFAULT_TARGET = new THREE.Vector3(0, 0.0, 0);
  camera.position.copy(DEFAULT_CAM_POS);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: isTransparentBg,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  if (isTransparentBg) {
    renderer.setClearColor(0x000000, 0);
  }
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  disposables.push(pmrem, envTex);

  const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, 0.72);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.8);
  keyLight.position.set(1.8, 3.8, 5.2);
  scene.add(keyLight);

  const cyanRim = new THREE.PointLight(0x38bdf8, 5.8, 16);
  cyanRim.position.set(-3.6, 0.9, 2.2);
  scene.add(cyanRim);

  const violetRim = new THREE.PointLight(0xa855f7, 5.2, 16);
  violetRim.position.set(3.6, -0.4, 2.2);
  scene.add(violetRim);

  let shadowMesh = null;
  if (options.showStudioFloor) {
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x060a14,
      roughness: 0.35,
      metalness: 0.55,
    });
    const floorGeo = new THREE.PlaneGeometry(24, 16);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.72;
    scene.add(floor);

    const glowTex = createFloorGlowTexture();
    const glowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const glowGeo = new THREE.PlaneGeometry(6.6, 2.6);
    shadowMesh = new THREE.Mesh(glowGeo, glowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -1.7, 0);
    scene.add(shadowMesh);

    disposables.push(floorMat, floorGeo, glowTex, glowMat, glowGeo);
  }

  // Hero Holographic Assembly (3-12 part THREE.Group)
  const panelRoot = new THREE.Group();
  scene.add(panelRoot);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // 1. Cyber server-room aura plane behind the hologram
  const backdropMat = createCyberBackdropMaterial();
  const backdropGeo = new THREE.PlaneGeometry(11.0, 6.2);
  const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
  backdropMesh.position.set(0, 0, -1.15);
  backdropMesh.visible = !isTransparentBg;
  panelRoot.add(backdropMesh);
  disposables.push(backdropMat, backdropGeo);

  const PANEL_W = 4.65;
  const PANEL_H = 2.95;

  // 2. Dark glass backplate
  const backShape = createRoundedRectShape(PANEL_W, PANEL_H, 0.18);
  const backGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  backGeo.center();
  const backMat = new THREE.MeshPhysicalMaterial({
    color: 0x091326,
    metalness: 0.35,
    roughness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.88,
  });
  const backMesh = new THREE.Mesh(backGeo, backMat);
  backMesh.position.z = -0.025;
  panelRoot.add(backMesh);
  disposables.push(backGeo, backMat);

  // 3. Chamfered brushed metallic outer bezel frame
  const bezelShape = createRoundedRectFrameShape(
    PANEL_W + 0.12,
    PANEL_H + 0.12,
    PANEL_W - 0.02,
    PANEL_H - 0.02,
    0.21,
    0.16,
  );
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 3,
  });
  bezelGeo.center();
  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    metalness: 0.88,
    roughness: 0.25,
    clearcoat: 0.5,
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  panelRoot.add(bezelMesh);
  disposables.push(bezelGeo, bezelMat);

  // 4. Dual Cyan-Violet Glowing Neon Perimeter Tube
  const perimCurve = createRoundedPerimeterCurve(PANEL_W + 0.01, PANEL_H + 0.01, 0.18);
  const neonTubeGeo = new THREE.TubeGeometry(perimCurve, 128, 0.018, 8, true);
  // Color vertex attribute: electric cyan on left/top/bottom, purple-violet accent on right edge
  const posAttr = neonTubeGeo.attributes.position;
  const tubeColors = new Float32Array(posAttr.count * 3);
  const cyanCol = new THREE.Color('#67e8f9');
  const violetCol = new THREE.Color('#c084fc');
  const mixCol = new THREE.Color();
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const t = THREE.MathUtils.clamp((x / (PANEL_W * 0.5) + 0.1) * 0.85, 0, 1);
    mixCol.copy(cyanCol).lerp(violetCol, t);
    tubeColors[i * 3] = mixCol.r;
    tubeColors[i * 3 + 1] = mixCol.g;
    tubeColors[i * 3 + 2] = mixCol.b;
  }
  neonTubeGeo.setAttribute('color', new THREE.BufferAttribute(tubeColors, 3));

  const neonRimMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    emissive: 0x38bdf8,
    emissiveIntensity: 2.0,
    roughness: 0.15,
    metalness: 0.1,
  });
  const neonRimMesh = new THREE.Mesh(neonTubeGeo, neonRimMat);
  neonRimMesh.position.z = 0.052;
  panelRoot.add(neonRimMesh);
  disposables.push(neonTubeGeo, neonRimMat);

  // 5. Dynamic Supersampled Holographic Screen Plane
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1280;
  screenCanvas.height = 800;
  const avatarBank = createAvatarSpriteBank();
  renderLeaderboardCanvas(screenCanvas, state, { phase: 0, scrollOffset: 240, surge: 0 }, avatarBank);

  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = maxAniso;

  const screenGeo = new THREE.PlaneGeometry(PANEL_W - 0.08, PANEL_H - 0.08);
  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTex,
    transparent: true,
    opacity: 0.98,
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.z = 0.042;
  panelRoot.add(screenMesh);
  disposables.push(screenTex, screenGeo, screenMat);

  // 6. 3D Right-Side Glowing Violet Scrollbar Thumb (interactive manual drag)
  const scrollThumbShape = createRoundedRectShape(0.06, 0.44, 0.026);
  const scrollThumbGeo = new THREE.ExtrudeGeometry(scrollThumbShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  scrollThumbGeo.center();
  const scrollThumbMat = new THREE.MeshStandardMaterial({
    color: 0xe9d5ff,
    emissive: 0xa855f7,
    emissiveIntensity: 2.2,
    roughness: 0.15,
    metalness: 0.2,
  });
  const scrollThumbMesh = new THREE.Mesh(scrollThumbGeo, scrollThumbMat);
  scrollThumbMesh.position.set(PANEL_W * 0.5 - 0.14, 0.18, 0.068);
  panelRoot.add(scrollThumbMesh);
  disposables.push(scrollThumbGeo, scrollThumbMat);

  // Invisible wider hit plane over the right-side scrollbar rail for effortless mouse/touch dragging
  const scrollRailHitGeo = new THREE.PlaneGeometry(0.42, PANEL_H * 0.74);
  const scrollRailHitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const scrollRailHitMesh = new THREE.Mesh(scrollRailHitGeo, scrollRailHitMat);
  scrollRailHitMesh.position.set(PANEL_W * 0.5 - 0.16, 0.0, 0.082);
  panelRoot.add(scrollRailHitMesh);
  disposables.push(scrollRailHitGeo, scrollRailHitMat);

  // 7. 3D Corner Tech Accent Brackets (cyan left, violet right)
  const bracketGeo = new THREE.BoxGeometry(0.18, 0.025, 0.04);
  const bracketCyanMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.8,
    metalness: 0.5,
    roughness: 0.2,
  });
  const bracketVioletMat = new THREE.MeshStandardMaterial({
    color: 0xe9d5ff,
    emissive: 0xa855f7,
    emissiveIntensity: 1.8,
    metalness: 0.5,
    roughness: 0.2,
  });
  [
    [-PANEL_W * 0.48, PANEL_H * 0.54, bracketCyanMat],
    [-PANEL_W * 0.48, -PANEL_H * 0.54, bracketCyanMat],
    [PANEL_W * 0.48, PANEL_H * 0.54, bracketVioletMat],
    [PANEL_W * 0.48, -PANEL_H * 0.54, bracketVioletMat],
  ].forEach(([bx, by, mat]) => {
    const b = new THREE.Mesh(bracketGeo, mat);
    b.position.set(bx, by, 0.04);
    panelRoot.add(b);
  });
  disposables.push(bracketGeo, bracketCyanMat, bracketVioletMat);

  // 8. Floating Cyan & Amber Holographic Sparks
  const SPARK_COUNT = 64;
  const sparkPos = new Float32Array(SPARK_COUNT * 3);
  const sparkCol = new Float32Array(SPARK_COUNT * 3);
  const sparkSeeds = new Float32Array(SPARK_COUNT * 4);
  const c1 = new THREE.Color('#67e8f9');
  const c2 = new THREE.Color('#fbbf24');
  const c3 = new THREE.Color('#c084fc');

  for (let i = 0; i < SPARK_COUNT; i++) {
    const x = (Math.random() - 0.5) * 7.6;
    const y = (Math.random() - 0.5) * 4.2;
    const z = (Math.random() - 0.5) * 1.8;
    sparkPos[i * 3] = x;
    sparkPos[i * 3 + 1] = y;
    sparkPos[i * 3 + 2] = z;

    const col = x < -0.5 ? c1 : x > 0.8 ? c2 : c3;
    sparkCol[i * 3] = col.r;
    sparkCol[i * 3 + 1] = col.g;
    sparkCol[i * 3 + 2] = col.b;

    sparkSeeds[i * 4] = x;
    sparkSeeds[i * 4 + 1] = Math.random();
    sparkSeeds[i * 4 + 2] = 0.45 + Math.random() * 0.85;
    sparkSeeds[i * 4 + 3] = 0.7 + Math.random() * 1.1;
  }

  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('aColor', new THREE.BufferAttribute(sparkCol, 3));
  sparkGeo.setAttribute('aSeed', new THREE.BufferAttribute(sparkSeeds, 4));

  const sparkMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uSurge: { value: 0.0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute vec4 aSeed;
      varying vec3 vColor;
      varying float vAlpha;
      uniform float uTime;
      uniform float uIntensity;
      uniform float uSurge;
      uniform float uPixelRatio;

      void main() {
        vColor = aColor;
        float life = fract(aSeed.y + uTime * 0.16 * aSeed.z);
        vec3 pos = position;
        pos.y += sin(uTime * 0.85 * aSeed.z + aSeed.y * 10.0) * 0.38 * uIntensity;
        pos.x = aSeed.x + cos(uTime * 0.65 * aSeed.z + aSeed.y * 12.0) * 0.28 * uIntensity;

        vAlpha = (0.45 + 0.55 * sin(life * 3.14159265)) * (0.7 + 0.3 * sin(uTime * 4.0 + aSeed.y * 18.0));
        vAlpha *= (0.85 + uSurge * 0.75);

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = (15.0 * aSeed.w * uPixelRatio) / max(1.0, -mvPos.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float glow = smoothstep(0.5, 0.06, d);
        float core = smoothstep(0.2, 0.0, d);
        gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.65), glow * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  sparkPoints.renderOrder = 4;
  panelRoot.add(sparkPoints);
  disposables.push(sparkGeo, sparkMat);

  let controls = null;
  if (options.enableOrbit) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    const initZ = getFittedZ(currentAspect);
    controls.minDistance = Math.max(3.6, initZ * 0.52);
    controls.maxDistance = Math.max(14.0, initZ * 1.9);
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.74;
    controls.update();
  }

  const raycaster = new THREE.Raycaster();
  let pointerDownX = 0;
  let pointerDownY = 0;
  let lastDragY = 0;
  let pointerTiltX = 0;
  let pointerTiltY = 0;
  let surgeEnergy = 0;
  let cameraTransitioning = false;
  let isDraggingScrollbar = false;
  let isDraggingList = false;

  const initialMaxScroll = getMaxScroll(state.players);
  const viewportListH = LIST_BOTTOM - LIST_TOP;
  const computeCenteredScroll = (idx) => {
    const raw = idx * ROW_PITCH - (viewportListH - ROW_H) / 2;
    return Math.max(0, Math.min(getMaxScroll(state.players), raw));
  };
  let scrollOffset =
    typeof options.initialScrollIndex === 'number' && options.initialScrollIndex >= 0
      ? computeCenteredScroll(options.initialScrollIndex)
      : Math.min(initialMaxScroll, 5 * ROW_PITCH);
  let targetScrollOffset = scrollOffset;

  function clampScroll(val) {
    const maxS = getMaxScroll(state.players);
    return Math.max(0, Math.min(maxS, Number(val) || 0));
  }

  function emitScrollChange() {
    const maxS = getMaxScroll(state.players);
    const ratio = maxS > 0 ? THREE.MathUtils.clamp(targetScrollOffset / maxS, 0, 1) : 0;
    options.onScrollChange?.({ offset: targetScrollOffset, maxScroll: maxS, ratio });
  }

  function setManualScroll(nextOffset, immediate = false) {
    targetScrollOffset = clampScroll(nextOffset);
    if (immediate) scrollOffset = targetScrollOffset;
    lastCanvasDraw = 0;
    emitScrollChange();
  }

  function updateScrollFromClientY(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    _vec2.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _vec2.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(_vec2, camera);
    const hits = raycaster.intersectObject(scrollRailHitMesh, false);
    if (hits.length > 0 && hits[0].uv) {
      const maxS = getMaxScroll(state.players);
      const ratio = THREE.MathUtils.clamp(1 - hits[0].uv.y, 0, 1);
      setManualScroll(ratio * maxS, true);
      return true;
    }
    return false;
  }

  function triggerSyncPulse() {
    surgeEnergy = 1.0;
    if (audioEnabled) sound.playSync();
  }

  function isPointerOverScrollbar(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    _vec2.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _vec2.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(_vec2, camera);
    return raycaster.intersectObjects([scrollThumbMesh, scrollRailHitMesh], false).length > 0;
  }

  function getScreenCanvasHit(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    _vec2.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _vec2.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(_vec2, camera);
    const hits = raycaster.intersectObject(screenMesh, false);
    if (hits.length > 0 && hits[0].uv) {
      return {
        x: hits[0].uv.x * screenCanvas.width,
        y: (1 - hits[0].uv.y) * screenCanvas.height,
      };
    }
    return null;
  }

  function onPointerMove(e) {
    if (isDraggingScrollbar) {
      if (!updateScrollFromClientY(e.clientX, e.clientY)) {
        const deltaY = e.clientY - pointerDownY;
        const rect = renderer.domElement.getBoundingClientRect();
        const maxS = getMaxScroll(state.players);
        const normDelta = deltaY / Math.max(120, rect.height * 0.48);
        setManualScroll(targetScrollOffset + normDelta * maxS, true);
      }
      pointerDownY = e.clientY;
      renderer.domElement.style.cursor = 'ns-resize';
      return;
    }

    if (isDraggingList) {
      const dy = lastDragY - e.clientY;
      lastDragY = e.clientY;
      const rect = renderer.domElement.getBoundingClientRect();
      const canvasPxPerDomPx = screenCanvas.height / Math.max(120, rect.height * 0.85);
      setManualScroll(targetScrollOffset + dy * canvasPxPerDomPx, true);
      renderer.domElement.style.cursor = 'grabbing';
      return;
    }

    const rect = renderer.domElement.getBoundingClientRect();
    if (options.enableTilt !== false) {
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTiltX = nx * 0.24;
      pointerTiltY = ny * 0.16;
    } else {
      pointerTiltX = 0;
      pointerTiltY = 0;
    }

    if (isPointerOverScrollbar(e.clientX, e.clientY)) {
      renderer.domElement.style.cursor = 'ns-resize';
    } else if (!options.enableOrbit) {
      const hit = getScreenCanvasHit(e.clientX, e.clientY);
      if (hit && hit.y >= 705) {
        renderer.domElement.style.cursor = 'pointer';
      } else if (hit && hit.y >= LIST_TOP && hit.y <= LIST_BOTTOM) {
        renderer.domElement.style.cursor = 'grab';
      } else {
        renderer.domElement.style.cursor = 'default';
      }
    } else {
      renderer.domElement.style.cursor = 'grab';
    }
  }

  function onPointerLeave() {
    if (isDraggingScrollbar || isDraggingList) return;
    pointerTiltX = 0;
    pointerTiltY = 0;
    renderer.domElement.style.cursor = 'default';
  }

  function onPointerDown(e) {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
    lastDragY = e.clientY;
    if (cameraTransitioning) cameraTransitioning = false;

    if (isPointerOverScrollbar(e.clientX, e.clientY)) {
      isDraggingScrollbar = true;
      if (controls) controls.enabled = false;
      updateScrollFromClientY(e.clientX, e.clientY);
      renderer.domElement.style.cursor = 'ns-resize';
      e.stopImmediatePropagation?.();
      return;
    }

    if (!options.enableOrbit) {
      const hit = getScreenCanvasHit(e.clientX, e.clientY);
      if (hit && hit.y >= LIST_TOP && hit.y <= LIST_BOTTOM) {
        isDraggingList = true;
        try {
          renderer.domElement.setPointerCapture?.(e.pointerId);
        } catch {}
        renderer.domElement.style.cursor = 'grabbing';
        e.stopImmediatePropagation?.();
      }
    }
  }

  function onPointerUp(e) {
    if (isDraggingScrollbar) {
      isDraggingScrollbar = false;
      if (controls) controls.enabled = true;
      renderer.domElement.style.cursor = options.enableOrbit ? 'grab' : 'default';
      return;
    }

    const wasDraggingList = isDraggingList;
    if (isDraggingList) {
      isDraggingList = false;
      try {
        renderer.domElement.releasePointerCapture?.(e.pointerId);
      } catch {}
      renderer.domElement.style.cursor = 'grab';
    }

    if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 6) return;
    const screenHit = getScreenCanvasHit(e.clientX, e.clientY);
    if (screenHit && screenHit.y >= 705) {
      triggerSyncPulse();
      options.onFooterClick?.();
      return;
    }
    if (wasDraggingList || screenHit) {
      triggerSyncPulse();
      options.onClick?.();
      return;
    }
    const rect = renderer.domElement.getBoundingClientRect();
    _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(_vec2, camera);
    const hits = raycaster.intersectObject(panelRoot, true);
    if (hits.length > 0) {
      triggerSyncPulse();
      options.onClick?.();
    }
  }

  function onWheel(e) {
    if (e.ctrlKey || e.metaKey) return;
    const rect = renderer.domElement.getBoundingClientRect();
    _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(_vec2, camera);
    const hits = raycaster.intersectObjects([screenMesh, backMesh, scrollThumbMesh, scrollRailHitMesh], false);
    if (hits.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      setManualScroll(targetScrollOffset + e.deltaY * 0.75, false);
    }
  }

  function onContextLost(e) {
    e.preventDefault();
    options.onContextLost?.(true);
  }

  function onContextRestored() {
    options.onContextLost?.(false);
  }

  const domEl = renderer.domElement;
  domEl.addEventListener('pointermove', onPointerMove);
  domEl.addEventListener('pointerleave', onPointerLeave);
  domEl.addEventListener('pointerdown', onPointerDown, true);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  domEl.addEventListener('wheel', onWheel, { passive: false, capture: true });
  domEl.addEventListener('webglcontextlost', onContextLost);
  domEl.addEventListener('webglcontextrestored', onContextRestored);

  function applyResponsiveFraming(w, h, refitCamera = false) {
    const aspect = w / Math.max(1, h);
    currentAspect = aspect;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    const fittedZ = getFittedZ(aspect);
    const isPortrait = aspect < 0.85;
    DEFAULT_CAM_POS.set(
      !options.enableOrbit || isPortrait ? 0 : -0.32,
      options.enableOrbit ? 0.1 : 0.04,
      fittedZ,
    );

    backdropMesh.scale.set(
      Math.max(1, aspect * 0.78),
      Math.max(1, (1 / Math.max(aspect, 0.42)) * 0.85),
      1,
    );

    if (controls) {
      controls.minDistance = Math.max(3.6, fittedZ * 0.52);
      controls.maxDistance = Math.max(14.0, fittedZ * 1.9);
    }

    if (refitCamera || cameraTransitioning) {
      camera.position.copy(DEFAULT_CAM_POS);
      if (controls) {
        controls.target.copy(DEFAULT_TARGET);
        controls.update();
      }
    }
    renderer.setSize(w, h);
  }

  applyResponsiveFraming(width, height, true);

  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    applyResponsiveFraming(w, h, true);
  });
  resizeObserver.observe(container);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const clock = new THREE.Clock();
  let livePhase = 0;
  let lastCanvasDraw = 0;
  let frameId = 0;
  let disposed = false;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const syncState = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (syncState === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    livePhase += dt * speed;
    const maxS = getMaxScroll(state.players);
    targetScrollOffset = Math.max(0, Math.min(maxS, targetScrollOffset));
    scrollOffset = THREE.MathUtils.damp(scrollOffset, targetScrollOffset, 12, dt);
    surgeEnergy = THREE.MathUtils.damp(surgeEnergy, 0, 5.0, dt);

    const amp = intensity;

    // Redraw holographic leaderboard canvas cleanly (~30fps on GPU, every frame on software WebGL)
    const nowMs = performance.now();
    if (isSoftwareGl || nowMs - lastCanvasDraw > 32) {
      renderLeaderboardCanvas(
        screenCanvas,
        state,
        { phase: livePhase, scrollOffset, surge: surgeEnergy },
        avatarBank,
      );
      screenTex.needsUpdate = true;
      lastCanvasDraw = nowMs;
    }

    // Position 3D violet scrollbar thumb strictly from manual scroll position (never auto-scrolls)
    const scrollRatio = maxS > 0 ? THREE.MathUtils.clamp(scrollOffset / maxS, 0, 1) : 0;
    scrollThumbMesh.position.y = THREE.MathUtils.lerp(0.76, -0.78, scrollRatio);
    scrollThumbMat.emissiveIntensity =
      (isDraggingScrollbar ? 2.9 : 1.9) + Math.sin(livePhase * 3.4) * 0.4 + surgeEnergy * 1.8;

    neonRimMat.emissiveIntensity =
      1.7 + Math.sin(livePhase * 2.8) * 0.45 * amp + surgeEnergy * 2.2;

    backdropMat.uniforms.uTime.value = livePhase;
    backdropMat.uniforms.uIntensity.value = amp;
    backdropMat.uniforms.uSurge.value = surgeEnergy;

    sparkMat.uniforms.uTime.value = livePhase;
    sparkMat.uniforms.uIntensity.value = amp;
    sparkMat.uniforms.uSurge.value = surgeEnergy;

    cyanRim.intensity = 5.4 + Math.sin(livePhase * 2.4) * 1.0 * amp + surgeEnergy * 3.5;
    violetRim.intensity = 4.9 + Math.cos(livePhase * 2.1) * 1.0 * amp + surgeEnergy * 3.0;

    let rootY = 0;
    let rootRotX = 0;
    let rootRotY = 0;
    let rootRotZ = 0;
    let rootScale = 1 + surgeEnergy * 0.04;

    const isPortraitViewport = currentAspect < 0.85;
    const baseYaw = isPortraitViewport ? 0.035 : 0.09;
    const yawScale = isPortraitViewport ? 0.65 : 1.0;

    if (motionMode === 'scan') {
      rootY = Math.sin(livePhase * 1.5) * 0.045 * amp;
      rootRotY = baseYaw + Math.sin(livePhase * 1.1) * 0.09 * amp * yawScale + pointerTiltX * 0.4;
      rootRotX = -0.04 + Math.cos(livePhase * 1.4) * 0.04 * amp + pointerTiltY * 0.4;
    } else if (motionMode === 'pulse') {
      const beat = Math.pow(Math.max(0, Math.sin(livePhase * 3.2)), 4);
      rootScale = 1 + beat * 0.055 * amp + surgeEnergy * 0.045;
      rootY = Math.sin(livePhase * 1.5) * 0.03 * amp;
      rootRotY = baseYaw + Math.cos(livePhase * 0.8) * 0.06 * amp * yawScale + pointerTiltX * 0.4;
      rootRotX = pointerTiltY * 0.4;
    } else if (motionMode === 'orbit') {
      rootY = Math.sin(livePhase * 1.4) * 0.05 * amp;
      rootRotY = Math.sin(livePhase * 0.9) * 0.22 * amp * yawScale + pointerTiltX * 0.3;
      rootRotX = Math.sin(livePhase * 1.2) * 0.07 * amp + pointerTiltY * 0.3;
      rootRotZ = Math.cos(livePhase * 0.9) * 0.025 * amp;
    } else if (motionMode === 'tilt') {
      rootY = Math.sin(livePhase * 1.3) * 0.02 * amp;
      rootRotY = pointerTiltX * 1.35 * amp * yawScale + Math.sin(livePhase * 0.65) * 0.03;
      rootRotX = pointerTiltY * 1.2 * amp + Math.cos(livePhase * 0.75) * 0.02;
      rootRotZ = -pointerTiltX * 0.14 * amp;
    } else {
      // 'stream' default matching the dynamic 3D tilt angle in the reference
      rootY = Math.sin(livePhase * 1.4) * 0.055 * amp;
      rootRotY = baseYaw + Math.sin(livePhase * 0.72) * 0.08 * amp * yawScale + pointerTiltX * 0.45;
      rootRotX = -0.05 + Math.cos(livePhase * 1.0) * 0.032 * amp + pointerTiltY * 0.45;
      rootRotZ = Math.sin(livePhase * 0.85) * 0.015 * amp;
    }

    _targetScale.setScalar(rootScale);
    panelRoot.scale.lerp(_targetScale, 1 - Math.exp(-10 * dt));
    panelRoot.position.y = THREE.MathUtils.damp(panelRoot.position.y, rootY, 8, dt);
    panelRoot.rotation.x = THREE.MathUtils.damp(panelRoot.rotation.x, rootRotX, 8, dt);
    panelRoot.rotation.y = THREE.MathUtils.damp(panelRoot.rotation.y, rootRotY, 8, dt);
    panelRoot.rotation.z = THREE.MathUtils.damp(panelRoot.rotation.z, rootRotZ, 8, dt);

    if (shadowMesh) {
      shadowMesh.material.opacity = THREE.MathUtils.clamp(
        0.82 - rootY * 1.4 + surgeEnergy * 0.2,
        0.45,
        0.95,
      );
    }

    if (cameraTransitioning && controls) {
      camera.position.lerp(DEFAULT_CAM_POS, 1 - Math.exp(-7 * dt));
      controls.target.lerp(DEFAULT_TARGET, 1 - Math.exp(-7 * dt));
      if (camera.position.distanceTo(DEFAULT_CAM_POS) < 0.015) {
        camera.position.copy(DEFAULT_CAM_POS);
        controls.target.copy(DEFAULT_TARGET);
        cameraTransitioning = false;
      }
    }

    if (controls) controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  emitScrollChange();
  tick();

  return {
    setLoadingText: (text) => {
      state.loadingText = String(text ?? '');
      lastCanvasDraw = 0;
    },
    setPlayersLabel: (label) => {
      state.playersLabel = String(label ?? '2,006 players');
      lastCanvasDraw = 0;
    },
    setLiveLabel: (label) => {
      state.liveLabel = String(label ?? '1 live');
      lastCanvasDraw = 0;
    },
    setProgress: (pct) => {
      state.progress = pct === null || pct === undefined ? null : Math.max(0, Math.min(100, Number(pct)));
      lastCanvasDraw = 0;
    },
    setYourRank: (rank, points) => {
      if (rank !== undefined) state.yourRank = String(rank);
      if (points !== undefined) state.yourPoints = String(points);
      lastCanvasDraw = 0;
    },
    setPlayers: (players) => {
      if (Array.isArray(players) && players.length > 0) {
        state.players = players;
        setManualScroll(targetScrollOffset, true);
      }
    },
    setScroll: (offset) => {
      setManualScroll(offset, false);
    },
    setScrollRatio: (ratio) => {
      const r = Math.max(0, Math.min(1, Number(ratio) || 0));
      setManualScroll(r * getMaxScroll(state.players), false);
    },
    scrollBy: (delta) => {
      setManualScroll(targetScrollOffset + (Number(delta) || 0), false);
    },
    scrollToIndex: (index, immediate = false) => {
      if (!Number.isFinite(index) || index < 0) return;
      setManualScroll(computeCenteredScroll(index), immediate);
    },
    getScrollState: () => {
      const maxS = getMaxScroll(state.players);
      return {
        offset: targetScrollOffset,
        maxScroll: maxS,
        ratio: maxS > 0 ? THREE.MathUtils.clamp(targetScrollOffset / maxS, 0, 1) : 0,
      };
    },
    setMotionMode: (mode) => {
      if (LEADERBOARD_LOADING_MOTION_MODES.includes(mode)) {
        motionMode = mode;
      }
    },
    setSpeed: (nextSpeed) => {
      speed = Math.max(0.25, Math.min(2.5, Number(nextSpeed) || 1.0));
    },
    setIntensity: (nextIntensity) => {
      intensity = Math.max(0.25, Math.min(2.2, Number(nextIntensity) || 1.0));
    },
    setAudioEnabled: (enabled) => {
      audioEnabled = Boolean(enabled);
    },
    setMasterVolume: (percent) => {
      sound.setVolume(percent / 100);
    },
    pulse: () => {
      triggerSyncPulse();
    },
    resetCamera: () => {
      cameraTransitioning = true;
    },
    destroy: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      domEl.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel, { capture: true });
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);
      controls?.dispose();
      disposables.forEach((d) => d.dispose?.());
      sound.dispose();
      renderer.dispose();
      if (domEl.parentElement === container) {
        container.removeChild(domEl);
      }
    },
  };
}
