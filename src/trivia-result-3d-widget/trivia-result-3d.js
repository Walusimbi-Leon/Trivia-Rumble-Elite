import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const _vec2 = new THREE.Vector2();
const _targetScale = new THREE.Vector3();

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
  const r = Math.min(radius, hw * 0.48, hh * 0.48);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function createRoundedRectRingShape(outerW, outerH, innerW, innerH, outerR, innerR) {
  const outer = createRoundedRectShape(outerW, outerH, outerR);
  const hw = innerW / 2;
  const hh = innerH / 2;
  const r = Math.min(innerR, hw * 0.48, hh * 0.48);
  const hole = new THREE.Path();
  // Clockwise inner cutout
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

function applyPlanarUVs(geometry, minX, maxX, minY, maxY) {
  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv[i * 2] = THREE.MathUtils.clamp((x - minX) / spanX, 0, 1);
    uv[i * 2 + 1] = THREE.MathUtils.clamp((y - minY) / spanY, 0, 1);
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

function createFloorShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.16)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 3) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['...'];
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else if (current) {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        let rest = words.slice(i).join(' ');
        while (ctx.measureText(rest).width > maxWidth && rest.length > 3) {
          rest = `${rest.slice(0, -4)}...`;
        }
        lines.push(rest);
        return lines;
      }
      current = word;
    } else {
      let clipped = word;
      while (ctx.measureText(clipped).width > maxWidth && clipped.length > 3) {
        clipped = `${clipped.slice(0, -4)}...`;
      }
      lines.push(clipped);
      current = '';
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawRoundedPill(ctx, x, y, w, h, r) {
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

/**
 * Resolve normalized status ('correct' | 'wrong' | 'timeout') from state/payload.
 */
function resolveResultStatus(s) {
  if (s.status === 'timeout' || s.isTimeout) return 'timeout';
  if (s.status === 'correct') return 'correct';
  if (s.status === 'wrong') return 'wrong';
  return s.isCorrect ? 'correct' : 'wrong';
}

/**
 * Format dynamic points cleanly whether the trivia app passes a number (150),
 * a signed string ("+150 Points"), or custom text ("+250 XP").
 */
export function formatTriviaPointsText(points = 100, pointsLabel = 'Points') {
  if (typeof points === 'string') {
    const trimmed = points.trim();
    if (!trimmed) return `+0 ${pointsLabel}`;
    if (/points|pts|xp/i.test(trimmed)) {
      return trimmed.startsWith('+') ? trimmed : `+${trimmed}`;
    }
    return `${trimmed.startsWith('+') ? trimmed : `+${trimmed}`} ${pointsLabel}`.trim();
  }
  const num = Number.isFinite(Number(points)) ? Number(points) : 0;
  const sign = num >= 0 ? '+' : '';
  return `${sign}${num} ${pointsLabel}`.trim();
}

function renderResultFaceCanvas(canvas, state) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  const status = resolveResultStatus(state);

  ctx.clearRect(0, 0, w, h);

  // Rich obsidian studio backdrop tinted by Correct (Emerald), Time's Up (Amber), or Incorrect (Crimson)
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 30, w * 0.5, h * 0.5, w * 0.65);
  if (status === 'correct') {
    bg.addColorStop(0, '#0a2e25');
    bg.addColorStop(0.55, '#091821');
    bg.addColorStop(1, '#060a12');
  } else if (status === 'timeout') {
    bg.addColorStop(0, '#362107');
    bg.addColorStop(0.55, '#1d130a');
    bg.addColorStop(1, '#080910');
  } else {
    bg.addColorStop(0, '#360d1c');
    bg.addColorStop(0.55, '#1a0d19');
    bg.addColorStop(1, '#080910');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle corner glow halos
  const accentGlow = ctx.createRadialGradient(w * 0.5, 40, 10, w * 0.5, 40, 360);
  accentGlow.addColorStop(
    0,
    status === 'correct'
      ? 'rgba(52, 211, 153, 0.28)'
      : status === 'timeout'
      ? 'rgba(251, 191, 36, 0.28)'
      : 'rgba(251, 113, 133, 0.28)',
  );
  accentGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = accentGlow;
  ctx.fillRect(0, 0, w, h);

  // Crisp subtle inner border
  ctx.strokeStyle =
    status === 'correct'
      ? 'rgba(52, 211, 153, 0.25)'
      : status === 'timeout'
      ? 'rgba(251, 191, 36, 0.28)'
      : 'rgba(251, 113, 133, 0.25)';
  ctx.lineWidth = 3;
  drawRoundedPill(ctx, 26, 26, w - 52, h - 52, 34);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (status === 'correct') {
    if (state.customText) {
      ctx.font = '800 72px "Outfit", "Inter", system-ui, -apple-system, sans-serif';
      const lines = wrapTextLines(ctx, state.customText, w - 130, 2);
      const textGrad = ctx.createLinearGradient(w * 0.2, 190, w * 0.8, 360);
      textGrad.addColorStop(0, '#ecfdf5');
      textGrad.addColorStop(0.55, '#6ee7b7');
      textGrad.addColorStop(1, '#fcd34d');
      ctx.fillStyle = textGrad;
      ctx.shadowColor = 'rgba(16, 185, 129, 0.45)';
      ctx.shadowBlur = 22;
      const lineHeight = 86;
      const startY = lines.length === 1 ? 265 : 225;
      lines.forEach((line, idx) => {
        ctx.fillText(line, w / 2, startY + idx * lineHeight);
      });
      ctx.shadowBlur = 0;
    } else {
      // Line 1: "Correct!" on its own line
      ctx.font = '800 78px "Outfit", "Inter", system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#ecfdf5';
      ctx.shadowColor = 'rgba(16, 185, 129, 0.45)';
      ctx.shadowBlur = 18;
      ctx.fillText('Correct!', w / 2, 178);
      ctx.shadowBlur = 0;

      // Line 2 directly underneath: "+60 Points" inside luminous pill
      const pointsText = formatTriviaPointsText(state.points, state.pointsLabel);
      const ptsFontSize = pointsText.length > 18 ? 58 : 74;
      ctx.font = `800 ${ptsFontSize}px "Outfit", "Inter", system-ui, -apple-system, sans-serif`;
      const boxW = Math.min(w - 140, Math.max(430, ctx.measureText(pointsText).width + 110));
      const boxH = 122;
      const boxX = (w - boxW) / 2;
      const boxY = 248;

      drawRoundedPill(ctx, boxX, boxY, boxW, boxH, 30);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.72)';
      ctx.stroke();

      const ptsGrad = ctx.createLinearGradient(w * 0.25, boxY, w * 0.75, boxY + boxH);
      ptsGrad.addColorStop(0, '#6ee7b7');
      ptsGrad.addColorStop(0.55, '#a7f3d0');
      ptsGrad.addColorStop(1, '#fcd34d');
      ctx.fillStyle = ptsGrad;
      ctx.shadowColor = 'rgba(16, 185, 129, 0.45)';
      ctx.shadowBlur = 20;
      ctx.fillText(pointsText, w / 2, boxY + boxH / 2 + 2);
      ctx.shadowBlur = 0;
    }

    // Sub-caption
    ctx.font = '600 28px "DM Sans", "Inter", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(167, 243, 208, 0.82)';
    ctx.fillText(state.subCaption || 'Score added to your round total', w / 2, 428);
  } else if (status === 'timeout') {
    // Status Pill Badge ("TIME'S UP!")
    const pillText = "TIME'S UP!";
    ctx.font = '800 34px "Outfit", "Inter", system-ui, -apple-system, sans-serif';
    const pillWidth = Math.max(250, ctx.measureText(pillText).width + 96);
    const pillX = (w - pillWidth) / 2;
    const pillY = 66;
    const pillH = 66;

    drawRoundedPill(ctx, pillX, pillY, pillWidth, pillH, 33);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.fillText(pillText, w / 2, pillY + pillH / 2 + 1);

    // Sub-header: "Time's Up! Correct Answer Was:"
    const prefix = state.timeoutPrefix || "Time's Up! Correct Answer Was:";
    ctx.font = '600 33px "DM Sans", "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(prefix, w / 2, 206);

    // Dynamic Correct Answer Box
    const answerText = state.customText || state.correctAnswer || '...';
    const fontSize = answerText.length > 26 ? 48 : answerText.length > 16 ? 58 : 66;
    ctx.font = `800 ${fontSize}px "Outfit", "Inter", system-ui, -apple-system, sans-serif`;
    const lines = wrapTextLines(ctx, answerText, w - 140, 2);

    const boxY = 248;
    const boxH = lines.length === 1 ? 124 : 168;
    drawRoundedPill(ctx, 84, boxY, w - 168, boxH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.stroke();

    const ansGrad = ctx.createLinearGradient(w * 0.25, boxY, w * 0.75, boxY + boxH);
    ansGrad.addColorStop(0, '#ffffff');
    ansGrad.addColorStop(1, '#fde68a');

    ctx.fillStyle = ansGrad;
    ctx.shadowColor = 'rgba(245, 158, 11, 0.38)';
    ctx.shadowBlur = 16;

    const lineH = fontSize + 12;
    const centerY = boxY + boxH / 2;
    const firstY = lines.length === 1 ? centerY : centerY - lineH * 0.45;
    lines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, firstY + idx * lineH);
    });
    ctx.shadowBlur = 0;

    if (state.subCaption) {
      ctx.font = '600 24px "DM Sans", "Inter", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(253, 230, 138, 0.78)';
      ctx.fillText(state.subCaption, w / 2, 444);
    }
  } else {
    // Status Pill Badge ("INCORRECT!")
    const pillText = 'INCORRECT!';
    ctx.font = '800 34px "Outfit", "Inter", system-ui, -apple-system, sans-serif';
    const pillWidth = Math.max(250, ctx.measureText(pillText).width + 96);
    const pillX = (w - pillWidth) / 2;
    const pillY = 66;
    const pillH = 66;

    drawRoundedPill(ctx, pillX, pillY, pillWidth, pillH, 33);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.20)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fb7185';
    ctx.stroke();

    ctx.fillStyle = '#fda4af';
    ctx.fillText(pillText, w / 2, pillY + pillH / 2 + 1);

    // Sub-header: "Incorrect! The right answer was:"
    const prefix = state.incorrectPrefix || 'Incorrect! The right answer was:';
    ctx.font = '600 34px "DM Sans", "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#fecdd3';
    ctx.fillText(prefix, w / 2, 206);

    // Dynamic Correct Answer Box
    const answerText = state.customText || state.correctAnswer || '...';
    const fontSize = answerText.length > 26 ? 50 : answerText.length > 16 ? 60 : 68;
    ctx.font = `800 ${fontSize}px "Outfit", "Inter", system-ui, -apple-system, sans-serif`;
    const lines = wrapTextLines(ctx, answerText, w - 140, 2);

    const boxY = 248;
    const boxH = lines.length === 1 ? 124 : 168;
    drawRoundedPill(ctx, 84, boxY, w - 168, boxH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.stroke();

    const ansGrad = ctx.createLinearGradient(w * 0.25, boxY, w * 0.75, boxY + boxH);
    ansGrad.addColorStop(0, '#ffffff');
    ansGrad.addColorStop(1, '#fde68a');

    ctx.fillStyle = ansGrad;
    ctx.shadowColor = 'rgba(244, 63, 94, 0.35)';
    ctx.shadowBlur = 16;

    const lineH = fontSize + 12;
    const centerY = boxY + boxH / 2;
    const firstY = lines.length === 1 ? centerY : centerY - lineH * 0.45;
    lines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, firstY + idx * lineH);
    });
    ctx.shadowBlur = 0;

    if (state.subCaption) {
      ctx.font = '600 24px "DM Sans", "Inter", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(253, 164, 175, 0.78)';
      ctx.fillText(state.subCaption, w / 2, 444);
    }
  }
}

class TriviaSoundEngine {
  constructor() {
    this.ctx = null;
    this.volume = 0.7;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setVolume(norm) {
    this.volume = Math.max(0, Math.min(1, norm));
  }

  playCorrectChime() {
    const ctx = this.ensureContext();
    if (!ctx || this.volume <= 0.01) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16 * this.volume, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  playTimeoutTone() {
    const ctx = this.ensureContext();
    if (!ctx || this.volume <= 0.01) return;
    const now = ctx.currentTime;
    const notes = [440.0, 329.63];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.14 * this.volume, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  playIncorrectTone() {
    const ctx = this.ensureContext();
    if (!ctx || this.volume <= 0.01) return;
    const now = ctx.currentTime;
    const notes = [311.13, 233.08];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.12;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 680;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.14 * this.volume, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

/**
 * Create and mount an active, living 3D Trivia Result Plaque inside any DOM container.
 * Pops out or zooms out smoothly after a user picks an answer or time runs out in a trivia app.
 */
export function createTriviaResult3DWidget(container, userOptions = {}) {
  if (!container) {
    throw new Error('createTriviaResult3DWidget requires a valid DOM container element.');
  }

  const options = {
    status: undefined,
    isCorrect: true,
    isTimeout: false,
    points: 150,
    pointsLabel: 'Points',
    correctAnswer: 'Jupiter',
    incorrectPrefix: 'Incorrect! The right answer was:',
    timeoutPrefix: "Time's Up! Correct Answer Was:",
    subCaption: '',
    customText: '',
    entranceMotion: 'popOut', // 'popOut' | 'zoomOut' | 'flipIn' | 'dropBounce'
    speed: 1.0,
    background: '#0d111a', // Pass 'transparent' to overlay directly over your trivia UI
    showStudioFloor: true,
    enableOrbit: true,
    enableSoundFeedback: false,
    masterVolume: 70,
    visible: true,
    onClick: null,
    onContextLost: null,
    ...userOptions,
  };

  let state = {
    status: options.status,
    isCorrect: Boolean(options.isCorrect),
    isTimeout: Boolean(options.isTimeout),
    points: options.points,
    pointsLabel: options.pointsLabel || 'Points',
    correctAnswer: options.correctAnswer || '...',
    incorrectPrefix: options.incorrectPrefix || 'Incorrect! The right answer was:',
    timeoutPrefix: options.timeoutPrefix || "Time's Up! Correct Answer Was:",
    subCaption: options.subCaption || '',
    customText: options.customText || '',
  };

  let entranceMotion = options.entranceMotion || 'popOut';
  let speed = Math.max(0.3, Math.min(2.5, Number(options.speed) || 1.0));
  let audioEnabled = Boolean(options.enableSoundFeedback);
  let isVisible = Boolean(options.visible);

  const sound = new TriviaSoundEngine();
  sound.setVolume(options.masterVolume / 100);

  const isSoftwareGl = detectSoftwareWebGL();
  const isTransparent = options.background === 'transparent';

  const scene = new THREE.Scene();
  if (!isTransparent) {
    const bgColor = new THREE.Color(options.background);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(bgColor, 0.036);
  }

  const width = container.clientWidth || 640;
  const height = container.clientHeight || 460;
  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
  const DEFAULT_CAM_POS = new THREE.Vector3(0, 0.22, 5.75);
  const DEFAULT_TARGET = new THREE.Vector3(0, 0.14, 0);
  camera.position.copy(DEFAULT_CAM_POS);
  camera.lookAt(DEFAULT_TARGET);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: isTransparent,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = options.enableOrbit ? 'none' : 'pan-y';
  container.appendChild(renderer.domElement);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  pmremGenerator.dispose();

  // Studio Lighting
  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
  keyLight.position.set(3.2, 4.8, 5.2);
  scene.add(keyLight);

  const accentLightLeft = new THREE.PointLight(0x10b981, 2.4, 12, 2);
  accentLightLeft.position.set(-2.8, 0.6, 2.1);
  scene.add(accentLightLeft);

  const accentLightRight = new THREE.PointLight(0xfbbf24, 2.0, 12, 2);
  accentLightRight.position.set(2.8, -0.3, 2.1);
  scene.add(accentLightRight);

  const disposables = [];
  if (options.showStudioFloor && !isTransparent) {
    const floorGeo = new THREE.PlaneGeometry(40, 40);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0a0e16,
      roughness: 0.42,
      metalness: 0.3,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.55;
    scene.add(floor);
    disposables.push(floorGeo, floorMat);

    const shadowTex = createFloorShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(4.6, 2.3);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.8,
    });
    const floorShadow = new THREE.Mesh(shadowGeo, shadowMat);
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.set(0, -1.53, 0);
    scene.add(floorShadow);
    disposables.push(shadowTex, shadowGeo, shadowMat);
  }

  // Root Plaque Group
  const plaqueRoot = new THREE.Group();
  plaqueRoot.position.set(0, 0.04, 0);
  plaqueRoot.visible = isVisible;
  if (!isVisible) {
    plaqueRoot.scale.setScalar(0.01);
  }
  scene.add(plaqueRoot);

  const plaqueBody = new THREE.Group();
  plaqueRoot.add(plaqueBody);

  // 1. Outer Satin-Dark Metallic Chassis
  const chassisShape = createRoundedRectShape(3.64, 2.18, 0.28);
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 4,
    curveSegments: 24,
  });
  chassisGeo.center();
  const chassisMat = new THREE.MeshPhysicalMaterial({
    color: 0x131b2b,
    metalness: 0.55,
    roughness: 0.28,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });
  const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
  chassisMesh.position.z = -0.02;
  plaqueBody.add(chassisMesh);
  disposables.push(chassisGeo, chassisMat);

  // 2. Glowing Status Neon Bezel Ring (Emerald when Correct, Amber when Time's Up, Rose-Crimson when Incorrect)
  const bezelShape = createRoundedRectRingShape(3.52, 3.34, 2.06, 1.88, 0.24, 0.19);
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.25,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 4,
    curveSegments: 24,
  });
  bezelGeo.center();
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: new THREE.Color(0x10b981),
    emissiveIntensity: 1.0,
    roughness: 0.2,
    metalness: 0.45,
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = 0.03;
  plaqueBody.add(bezelMesh);
  disposables.push(bezelGeo, bezelMat);

  // 3. Dynamic High-DPI Result Screen Display (1024x512 CanvasTexture)
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 1024;
  faceCanvas.height = 512;
  renderResultFaceCanvas(faceCanvas, state);
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const screenGeo = new THREE.ShapeGeometry(createRoundedRectShape(3.34, 1.88, 0.19), 24);
  applyPlanarUVs(screenGeo, -1.67, 1.67, -0.94, 0.94);
  const screenMat = new THREE.MeshPhysicalMaterial({
    map: faceTex,
    emissiveMap: faceTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.58,
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.z = 0.145;
  plaqueBody.add(screenMesh);
  disposables.push(faceTex, screenGeo, screenMat);

  // 4. Sculpted 3D Status Medallion (Checkmark ✓, Cross ✕, or Clock 🕒) at top center
  const medallionGroup = new THREE.Group();
  medallionGroup.position.set(0, 1.08, 0.22);
  plaqueBody.add(medallionGroup);

  const medRingGeo = new THREE.TorusGeometry(0.32, 0.048, 16, 48);
  const medDiscGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.07, 36);
  medDiscGeo.rotateX(Math.PI / 2);

  const medRingMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: new THREE.Color(0x10b981),
    emissiveIntensity: 1.15,
    metalness: 0.5,
    roughness: 0.18,
  });
  const medDiscMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1622,
    metalness: 0.35,
    roughness: 0.2,
    clearcoat: 1.0,
  });

  const medRing = new THREE.Mesh(medRingGeo, medRingMat);
  const medDisc = new THREE.Mesh(medDiscGeo, medDiscMat);
  medallionGroup.add(medDisc, medRing);
  disposables.push(medRingGeo, medDiscGeo, medRingMat, medDiscMat);

  // 3D Checkmark (✓) geometry
  const checkShape = new THREE.Shape();
  checkShape.moveTo(-0.14, 0.01);
  checkShape.lineTo(-0.09, 0.06);
  checkShape.lineTo(-0.03, -0.02);
  checkShape.lineTo(0.11, 0.14);
  checkShape.lineTo(0.16, 0.09);
  checkShape.lineTo(-0.03, -0.12);
  checkShape.closePath();
  const checkGeo = new THREE.ExtrudeGeometry(checkShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 3,
  });
  checkGeo.center();
  const checkMat = new THREE.MeshPhysicalMaterial({
    color: 0x6ee7b7,
    emissive: new THREE.Color(0x10b981),
    emissiveIntensity: 0.9,
    metalness: 0.3,
    roughness: 0.15,
    clearcoat: 1.0,
  });
  const checkMesh = new THREE.Mesh(checkGeo, checkMat);
  checkMesh.position.z = 0.05;
  medallionGroup.add(checkMesh);
  disposables.push(checkGeo, checkMat);

  // 3D Cross (✕) geometry
  const crossGroup = new THREE.Group();
  const armGeo = new THREE.BoxGeometry(0.30, 0.065, 0.065);
  const crossMat = new THREE.MeshPhysicalMaterial({
    color: 0xfda4af,
    emissive: new THREE.Color(0xf43f5e),
    emissiveIntensity: 0.95,
    metalness: 0.3,
    roughness: 0.15,
    clearcoat: 1.0,
  });
  const armA = new THREE.Mesh(armGeo, crossMat);
  armA.rotation.z = Math.PI / 4;
  const armB = new THREE.Mesh(armGeo, crossMat);
  armB.rotation.z = -Math.PI / 4;
  crossGroup.add(armA, armB);
  crossGroup.position.z = 0.05;
  medallionGroup.add(crossGroup);
  disposables.push(armGeo, crossMat);

  // 3D Clock (Time's Up) geometry
  const clockGroup = new THREE.Group();
  const clockMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 0.95,
    metalness: 0.35,
    roughness: 0.14,
    clearcoat: 1.0,
  });
  const minuteHandGeo = new THREE.BoxGeometry(0.052, 0.17, 0.055);
  const hourHandGeo = new THREE.BoxGeometry(0.13, 0.052, 0.055);
  const centerHubGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.062, 18);
  centerHubGeo.rotateX(Math.PI / 2);

  const minuteHand = new THREE.Mesh(minuteHandGeo, clockMat);
  minuteHand.position.set(0, 0.065, 0);
  const hourHand = new THREE.Mesh(hourHandGeo, clockMat);
  hourHand.position.set(0.055, 0, 0);
  const centerHub = new THREE.Mesh(centerHubGeo, clockMat);

  clockGroup.add(minuteHand, hourHand, centerHub);
  clockGroup.position.z = 0.05;
  medallionGroup.add(clockGroup);
  disposables.push(minuteHandGeo, hourHandGeo, centerHubGeo, clockMat);

  // 5. Six Orbiting 3D Sparkle Gems around the plaque
  const gemGeo = new THREE.OctahedronGeometry(0.065, 0);
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: new THREE.Color(0x34d399),
    emissiveIntensity: 1.2,
    metalness: 0.3,
    roughness: 0.12,
  });
  const gems = [];
  for (let i = 0; i < 6; i++) {
    const gem = new THREE.Mesh(gemGeo, gemMat);
    gem.userData = {
      angleOffset: (i / 6) * Math.PI * 2,
      radiusX: 2.02 + (i % 2) * 0.14,
      radiusY: 1.22 + (i % 2) * 0.1,
      zAmp: 0.25 + (i % 3) * 0.08,
    };
    plaqueBody.add(gem);
    gems.push(gem);
  }
  disposables.push(gemGeo, gemMat);

  const COLOR_CORRECT_MAIN = new THREE.Color(0x34d399);
  const COLOR_CORRECT_EMISSIVE = new THREE.Color(0x10b981);
  const COLOR_CORRECT_GEM = new THREE.Color(0xfde68a);
  const COLOR_TIMEOUT_MAIN = new THREE.Color(0xfbbf24);
  const COLOR_TIMEOUT_EMISSIVE = new THREE.Color(0xf59e0b);
  const COLOR_TIMEOUT_GEM = new THREE.Color(0xfef08a);
  const COLOR_WRONG_MAIN = new THREE.Color(0xfb7185);
  const COLOR_WRONG_EMISSIVE = new THREE.Color(0xf43f5e);
  const COLOR_WRONG_GEM = new THREE.Color(0xfca5a5);

  function syncResultVisuals() {
    renderResultFaceCanvas(faceCanvas, state);
    faceTex.needsUpdate = true;

    const status = resolveResultStatus(state);
    checkMesh.visible = status === 'correct';
    crossGroup.visible = status === 'wrong';
    clockGroup.visible = status === 'timeout';

    if (status === 'correct') {
      bezelMat.color.copy(COLOR_CORRECT_MAIN);
      bezelMat.emissive.copy(COLOR_CORRECT_EMISSIVE);
      medRingMat.color.copy(COLOR_CORRECT_MAIN);
      medRingMat.emissive.copy(COLOR_CORRECT_EMISSIVE);
      gemMat.color.copy(COLOR_CORRECT_GEM);
      gemMat.emissive.copy(COLOR_CORRECT_EMISSIVE);
      accentLightLeft.color.setHex(0x10b981);
      accentLightRight.color.setHex(0xfbbf24);
    } else if (status === 'timeout') {
      bezelMat.color.copy(COLOR_TIMEOUT_MAIN);
      bezelMat.emissive.copy(COLOR_TIMEOUT_EMISSIVE);
      medRingMat.color.copy(COLOR_TIMEOUT_MAIN);
      medRingMat.emissive.copy(COLOR_TIMEOUT_EMISSIVE);
      gemMat.color.copy(COLOR_TIMEOUT_GEM);
      gemMat.emissive.copy(COLOR_TIMEOUT_EMISSIVE);
      accentLightLeft.color.setHex(0xf59e0b);
      accentLightRight.color.setHex(0xfde047);
    } else {
      bezelMat.color.copy(COLOR_WRONG_MAIN);
      bezelMat.emissive.copy(COLOR_WRONG_EMISSIVE);
      medRingMat.color.copy(COLOR_WRONG_MAIN);
      medRingMat.emissive.copy(COLOR_WRONG_EMISSIVE);
      gemMat.color.copy(COLOR_WRONG_GEM);
      gemMat.emissive.copy(COLOR_WRONG_EMISSIVE);
      accentLightLeft.color.setHex(0xf43f5e);
      accentLightRight.color.setHex(0xf59e0b);
    }
  }

  syncResultVisuals();

  // Entrance Animation State Machine
  let entranceTime = 0;
  let entranceActive = isVisible;
  let clickBurst = 0;
  let pointerTiltX = 0;
  let pointerTiltY = 0;
  let cameraTransitioning = false;
  let clearedWhileHidden = !isVisible;

  function triggerEntrance(nextMotion = entranceMotion) {
    entranceMotion = nextMotion || entranceMotion;
    entranceTime = 0;
    entranceActive = true;
    isVisible = true;
    clearedWhileHidden = false;
    plaqueRoot.visible = true;
    plaqueRoot.scale.setScalar(0.06);
  }

  let controls = null;
  if (options.enableOrbit) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.8;
    controls.maxDistance = 11.5;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.74;
    controls.update();
  }

  const raycaster = new THREE.Raycaster();
  let pointerDownX = 0;
  let pointerDownY = 0;

  function onPointerMove(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerTiltX = nx * 0.12;
    pointerTiltY = ny * 0.08;
  }

  function onPointerLeave() {
    pointerTiltX = 0;
    pointerTiltY = 0;
  }

  function onPointerDown(e) {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
    if (cameraTransitioning) cameraTransitioning = false;
  }

  function onPointerUp(e) {
    if (!isVisible) return;
    if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(_vec2, camera);
    const hits = raycaster.intersectObject(plaqueBody, true);
    if (hits.length > 0) {
      clickBurst = 1.0;
      if (audioEnabled) {
        const status = resolveResultStatus(state);
        if (status === 'correct') sound.playCorrectChime();
        else if (status === 'timeout') sound.playTimeoutTone();
        else sound.playIncorrectTone();
      }
      options.onClick?.({ ...state });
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
  domEl.addEventListener('pointerdown', onPointerDown);
  domEl.addEventListener('pointerup', onPointerUp);
  domEl.addEventListener('webglcontextlost', onContextLost);
  domEl.addEventListener('webglcontextrestored', onContextRestored);

  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (!isVisible && !plaqueRoot.visible) {
      clearedWhileHidden = false;
    }
  });
  resizeObserver.observe(container);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const clock = new THREE.Clock();
  let livePhase = 0;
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

  function computeEntranceTransform(t, motion) {
    const p = Math.min(1, t / 0.68);
    if (p >= 1) {
      return { scale: 1, z: 0, y: 0, rotY: 0, rotX: 0, done: true };
    }

    if (motion === 'zoomOut') {
      const ease = 1 - Math.pow(1 - p, 3.2);
      return {
        scale: THREE.MathUtils.lerp(2.05, 1.0, ease),
        z: THREE.MathUtils.lerp(2.2, 0, ease),
        y: THREE.MathUtils.lerp(0.28, 0, ease),
        rotY: (1 - ease) * -0.25,
        rotX: (1 - ease) * 0.14,
        done: false,
      };
    }

    if (motion === 'flipIn') {
      const ease = 1 - Math.pow(1 - p, 3);
      return {
        scale: THREE.MathUtils.lerp(0.25, 1.0, ease),
        z: Math.sin(p * Math.PI) * 0.65,
        y: Math.sin(p * Math.PI) * 0.18,
        rotY: (1 - ease) * Math.PI * 2,
        rotX: (1 - ease) * 0.25,
        done: false,
      };
    }

    if (motion === 'dropBounce') {
      const c4 = (2 * Math.PI) / 3;
      const bounce = p === 0 ? 0 : Math.pow(2, -9 * p) * Math.sin((p * 10 - 0.75) * c4) + 1;
      return {
        scale: 0.75 + 0.25 * Math.min(1.12, bounce),
        z: (1 - Math.min(1, p * 1.4)) * 0.4,
        y: (1 - bounce) * 1.9,
        rotY: 0,
        rotX: (1 - bounce) * -0.22,
        done: false,
      };
    }

    // Default 'popOut': spring pop toward the viewer with overshoot
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const backOut = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    return {
      scale: Math.max(0.05, backOut),
      z: Math.sin(p * Math.PI) * 0.55,
      y: (1 - backOut) * -0.25,
      rotY: (1 - Math.min(1, p * 1.25)) * -0.35,
      rotX: (1 - Math.min(1, p * 1.25)) * 0.18,
      done: false,
    };
  }

  function tick() {
    if (disposed) return;

    const dt = Math.min(clock.getDelta(), 0.05);

    if (!isVisible && !plaqueRoot.visible) {
      if (!clearedWhileHidden) {
        if (controls) controls.update();
        renderer.render(scene, camera);
        clearedWhileHidden = true;
      }
    } else {
      livePhase += dt * speed;
      clickBurst = THREE.MathUtils.damp(clickBurst, 0, 7, dt);

      let ent = { scale: 1, z: 0, y: 0, rotY: 0, rotX: 0, done: true };
      if (entranceActive) {
        entranceTime += dt * Math.max(0.7, speed);
        ent = computeEntranceTransform(entranceTime, entranceMotion);
        if (ent.done) entranceActive = false;
      }

      // Living idle motion: smooth levitation, subtle alive tilt & pointer tracking
      const targetScale = isVisible ? ent.scale * (1 + clickBurst * 0.05) : 0.01;
      _targetScale.setScalar(targetScale);
      plaqueRoot.scale.lerp(_targetScale, entranceActive ? 0.65 : 1 - Math.exp(-12 * dt));
      if (!isVisible && plaqueRoot.scale.x < 0.03) {
        plaqueRoot.visible = false;
      }

      const idleFloatY = Math.sin(livePhase * 1.8) * 0.055;
      const idleTiltX = Math.sin(livePhase * 1.15) * 0.03 + pointerTiltY;
      const idleTiltY = Math.cos(livePhase * 0.9) * 0.065 + pointerTiltX;
      const idleTiltZ = Math.sin(livePhase * 1.35) * 0.018;

      plaqueRoot.position.y = 0.04 + idleFloatY + ent.y;
      plaqueRoot.position.z = ent.z;
      plaqueRoot.rotation.x = THREE.MathUtils.damp(plaqueRoot.rotation.x, idleTiltX + ent.rotX, 12, dt);
      plaqueRoot.rotation.y = THREE.MathUtils.damp(plaqueRoot.rotation.y, idleTiltY + ent.rotY, 12, dt);
      plaqueRoot.rotation.z = THREE.MathUtils.damp(plaqueRoot.rotation.z, idleTiltZ, 12, dt);

      // Living Medallion pulse & playful bob
      const medScale = 1 + Math.sin(livePhase * 3.1) * 0.045 + clickBurst * 0.14;
      medallionGroup.scale.setScalar(medScale);
      medallionGroup.position.y = 1.08 + Math.sin(livePhase * 2.4 + 0.6) * 0.025;
      medallionGroup.rotation.y = Math.sin(livePhase * 1.6) * 0.18 + ent.rotY * 0.5;

      // Bezel & lights subtle breathing pulse
      const glowWave = 0.95 + Math.sin(livePhase * 2.8) * 0.18 + clickBurst * 0.65;
      bezelMat.emissiveIntensity = glowWave;
      medRingMat.emissiveIntensity = 1.05 + Math.sin(livePhase * 3.0) * 0.22 + clickBurst * 0.7;

      // Orbiting 3D Gems around plaque
      gems.forEach((gem, idx) => {
        const { angleOffset, radiusX, radiusY, zAmp } = gem.userData;
        const a = angleOffset + livePhase * (0.75 + clickBurst * 1.5);
        gem.position.x = Math.cos(a) * radiusX;
        gem.position.y = Math.sin(a) * radiusY;
        gem.position.z = 0.12 + Math.sin(a * 2 + idx) * zAmp;
        gem.rotation.x = livePhase * 2.1 + idx;
        gem.rotation.y = livePhase * 2.6 + idx;
        gem.scale.setScalar(0.85 + Math.sin(livePhase * 4 + idx) * 0.2 + clickBurst * 0.4);
      });

      if (cameraTransitioning && controls) {
        camera.position.lerp(DEFAULT_CAM_POS, 1 - Math.exp(-7 * dt));
        controls.target.lerp(DEFAULT_TARGET, 1 - Math.exp(-7 * dt));
        if (camera.position.distanceTo(DEFAULT_CAM_POS) < 0.015) {
          camera.position.copy(DEFAULT_CAM_POS);
          controls.target.copy(DEFAULT_TARGET);
          cameraTransitioning = false;
        }
      }

      if (controls) {
        controls.update();
      }

      renderer.render(scene, camera);
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    /**
     * Call this right after the trivia user picks an option or when time expires!
     * Updates text & colors dynamically and triggers the pop-out / zoom-out motion.
     */
    showResult: (result = {}) => {
      let nextStatus = result.status;
      if (nextStatus === undefined) {
        if (result.isTimeout) {
          nextStatus = 'timeout';
        } else if (result.isCorrect !== undefined) {
          nextStatus = result.isCorrect ? 'correct' : 'wrong';
        }
      }

      state = {
        ...state,
        ...result,
        status: nextStatus !== undefined ? nextStatus : state.status,
        isTimeout:
          result.isTimeout !== undefined
            ? Boolean(result.isTimeout)
            : nextStatus !== undefined
            ? nextStatus === 'timeout'
            : state.isTimeout,
        isCorrect:
          result.isCorrect !== undefined
            ? Boolean(result.isCorrect)
            : nextStatus !== undefined
            ? nextStatus === 'correct'
            : state.isCorrect,
        points: result.points !== undefined ? result.points : state.points,
        pointsLabel: result.pointsLabel !== undefined ? result.pointsLabel : state.pointsLabel,
        correctAnswer:
          result.correctAnswer !== undefined ? result.correctAnswer : state.correctAnswer,
        incorrectPrefix:
          result.incorrectPrefix !== undefined ? result.incorrectPrefix : state.incorrectPrefix,
        timeoutPrefix:
          result.timeoutPrefix !== undefined ? result.timeoutPrefix : state.timeoutPrefix,
        subCaption: result.subCaption !== undefined ? result.subCaption : state.subCaption,
        customText: result.customText !== undefined ? result.customText : '',
      };

      syncResultVisuals();
      triggerEntrance(result.entranceMotion || entranceMotion);

      if (audioEnabled || result.playSound) {
        const status = resolveResultStatus(state);
        if (status === 'correct') sound.playCorrectChime();
        else if (status === 'timeout') sound.playTimeoutTone();
        else sound.playIncorrectTone();
      }
    },
    hide: () => {
      isVisible = false;
      entranceActive = false;
      clearedWhileHidden = false;
    },
    replayEntrance: (motion) => {
      triggerEntrance(motion || entranceMotion);
      if (audioEnabled) {
        const status = resolveResultStatus(state);
        if (status === 'correct') sound.playCorrectChime();
        else if (status === 'timeout') sound.playTimeoutTone();
        else sound.playIncorrectTone();
      }
    },
    setEntranceMotion: (motion) => {
      entranceMotion = motion || 'popOut';
    },
    setSpeed: (nextSpeed) => {
      speed = Math.max(0.3, Math.min(2.5, Number(nextSpeed) || 1.0));
    },
    setAudioEnabled: (enabled) => {
      audioEnabled = Boolean(enabled);
    },
    setMasterVolume: (percent) => {
      sound.setVolume(percent / 100);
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
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointerup', onPointerUp);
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
