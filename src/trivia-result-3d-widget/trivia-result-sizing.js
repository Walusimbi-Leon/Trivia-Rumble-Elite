/**
 * Dedicated Sizing & Layout-Fit Helper for Trivia Result 3D Widget.
 * Makes it easy to size the 3D Correct/Incorrect plaque for mobile cards,
 * compact modal banners, or full-screen trivia overlays, smaller or bigger.
 */

export const TRIVIA_SIZE_PRESETS = {
  xs: { width: 220, height: 145 },
  sm: { width: 320, height: 210 },
  md: { width: 460, height: 300 },
  lg: { width: 620, height: 400 },
  xl: { width: 780, height: 500 },
  full: { width: '100%', height: '100%' },
};

function toCssUnit(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return `${Math.max(80, Math.round(value))}px`;
  }
  return String(value);
}

export function applyTriviaResult3DSize(container, size = 'md') {
  if (!container) {
    throw new Error('applyTriviaResult3DSize requires a valid DOM container element.');
  }

  let width = TRIVIA_SIZE_PRESETS.md.width;
  let height = TRIVIA_SIZE_PRESETS.md.height;
  let scale = 1;
  let preset = 'md';

  if (typeof size === 'string' && TRIVIA_SIZE_PRESETS[size]) {
    preset = size;
    width = TRIVIA_SIZE_PRESETS[size].width;
    height = TRIVIA_SIZE_PRESETS[size].height;
  } else if (typeof size === 'number' && Number.isFinite(size)) {
    preset = 'custom';
    scale = Math.max(0.3, Math.min(2.8, size));
    width = Math.round(TRIVIA_SIZE_PRESETS.md.width * scale);
    height = Math.round(TRIVIA_SIZE_PRESETS.md.height * scale);
  } else if (size && typeof size === 'object') {
    preset = size.preset && TRIVIA_SIZE_PRESETS[size.preset] ? size.preset : 'custom';
    const base = TRIVIA_SIZE_PRESETS[preset] || TRIVIA_SIZE_PRESETS.md;
    scale = typeof size.scale === 'number' ? Math.max(0.3, Math.min(2.8, size.scale)) : 1;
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

export function createTriviaResult3DSizer(container, initialSize = 'md') {
  let state = applyTriviaResult3DSize(container, initialSize);
  const baseWidth = typeof state.width === 'number' ? state.width : TRIVIA_SIZE_PRESETS.md.width;
  const baseHeight = typeof state.height === 'number' ? state.height : TRIVIA_SIZE_PRESETS.md.height;
  let currentScale = state.scale || 1;

  return {
    setPreset: (presetName) => {
      state = applyTriviaResult3DSize(container, presetName);
      currentScale = 1;
      return state;
    },
    setDimensions: (width, height = Math.round(Number(width) * 0.65)) => {
      state = applyTriviaResult3DSize(container, { width, height, scale: 1 });
      currentScale = 1;
      return state;
    },
    setScale: (multiplier) => {
      currentScale = Math.max(0.3, Math.min(2.8, Number(multiplier) || 1));
      state = applyTriviaResult3DSize(container, {
        width: baseWidth,
        height: baseHeight,
        scale: currentScale,
      });
      return state;
    },
    makeSmaller: (step = 0.2) => {
      currentScale = Math.max(0.3, currentScale - Math.abs(step));
      state = applyTriviaResult3DSize(container, {
        width: baseWidth,
        height: baseHeight,
        scale: currentScale,
      });
      return state;
    },
    makeBigger: (step = 0.2) => {
      currentScale = Math.min(2.8, currentScale + Math.abs(step));
      state = applyTriviaResult3DSize(container, {
        width: baseWidth,
        height: baseHeight,
        scale: currentScale,
      });
      return state;
    },
    getSize: () => ({ ...state, scale: currentScale }),
  };
}
