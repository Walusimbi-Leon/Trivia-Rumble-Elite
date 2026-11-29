/**
 * Dedicated Sizing & Layout Helper for 0/1 Answered 3D Widget.
 * Makes it easy to resize the 3D smaller or bigger or place it inside
 * a quiz header, progress HUD, modal, or full-screen stage.
 */

export const ANSWERED_WORD_SIZE_PRESETS = {
  xs: { width: 220, height: 124 },
  sm: { width: 340, height: 192 },
  md: { width: 520, height: 292 },
  lg: { width: 720, height: 405 },
  xl: { width: 960, height: 540 },
  full: { width: '100%', height: '100%' },
};

function toCssUnit(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return `${Math.max(24, Math.round(value))}px`;
  }
  return String(value);
}

export function applyAnsweredWord3DSize(container, size = 'md') {
  if (!container) {
    throw new Error('applyAnsweredWord3DSize requires a valid DOM container element.');
  }

  let width = ANSWERED_WORD_SIZE_PRESETS.md.width;
  let height = ANSWERED_WORD_SIZE_PRESETS.md.height;
  let scale = 1;
  let preset = 'md';

  if (typeof size === 'string' && ANSWERED_WORD_SIZE_PRESETS[size]) {
    preset = size;
    width = ANSWERED_WORD_SIZE_PRESETS[size].width;
    height = ANSWERED_WORD_SIZE_PRESETS[size].height;
  } else if (typeof size === 'number' && Number.isFinite(size)) {
    preset = 'custom';
    scale = Math.max(0.25, Math.min(3.0, size));
    width = Math.round(ANSWERED_WORD_SIZE_PRESETS.md.width * scale);
    height = Math.round(ANSWERED_WORD_SIZE_PRESETS.md.height * scale);
  } else if (size && typeof size === 'object') {
    preset = size.preset && ANSWERED_WORD_SIZE_PRESETS[size.preset] ? size.preset : 'custom';
    const base = ANSWERED_WORD_SIZE_PRESETS[preset] || ANSWERED_WORD_SIZE_PRESETS.md;
    scale = typeof size.scale === 'number' ? Math.max(0.25, Math.min(3.0, size.scale)) : 1;
    const rawW = size.width !== undefined ? size.width : base.width;
    const rawH = size.height !== undefined ? size.height : base.height;
    width = typeof rawW === 'number' ? Math.round(rawW * scale) : rawW;
    height = typeof rawH === 'number' ? Math.round(rawH * scale) : rawH;
  }

  container.style.width = toCssUnit(width);
  container.style.height = toCssUnit(height);
  container.style.flexShrink = '0';
  container.style.position = container.style.position || 'relative';
  container.style.transition = 'width 220ms ease, height 220ms ease';

  return { width, height, scale, preset };
}

export function createAnsweredWord3DSizer(container, initialSize = 'md') {
  let state = applyAnsweredWord3DSize(container, initialSize);
  const baseWidth =
    typeof state.width === 'number' ? state.width : ANSWERED_WORD_SIZE_PRESETS.md.width;
  const baseHeight =
    typeof state.height === 'number' ? state.height : ANSWERED_WORD_SIZE_PRESETS.md.height;
  let currentScale = state.scale || 1;

  return {
    setPreset: (presetName) => {
      state = applyAnsweredWord3DSize(container, presetName);
      currentScale = 1;
      return state;
    },
    setDimensions: (width, height = Math.round(Number(width) * 0.5625)) => {
      state = applyAnsweredWord3DSize(container, { width, height, scale: 1 });
      currentScale = 1;
      return state;
    },
    setScale: (multiplier) => {
      currentScale = Math.max(0.25, Math.min(3.0, Number(multiplier) || 1));
      state = applyAnsweredWord3DSize(container, {
        width: baseWidth,
        height: baseHeight,
        scale: currentScale,
      });
      return state;
    },
    makeSmaller: (step = 0.2) => {
      currentScale = Math.max(0.25, currentScale - Math.abs(step));
      state = applyAnsweredWord3DSize(container, {
        width: baseWidth,
        height: baseHeight,
        scale: currentScale,
      });
      return state;
    },
    makeBigger: (step = 0.2) => {
      currentScale = Math.min(3.0, currentScale + Math.abs(step));
      state = applyAnsweredWord3DSize(container, {
        width: baseWidth,
        height: baseHeight,
        scale: currentScale,
      });
      return state;
    },
    getSize: () => ({ ...state, scale: currentScale }),
  };
}
