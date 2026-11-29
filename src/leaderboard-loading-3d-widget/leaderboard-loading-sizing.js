/**
 * Dedicated Sizing & Cross-Device Layout Helper for Leaderboard Loading 3D Widget.
 * Makes it easy to adapt across Phone Portrait (9:16), Tablet (4:3), Desktop Full
 * Screen (100% x 100%), or make the 3D smaller or bigger dynamically.
 */

export const LEADERBOARD_LOADING_SIZE_PRESETS = {
  xs: { width: 220, height: 138, maxWidth: '100%', aspectRatio: 'auto' },
  sm: { width: 340, height: 212, maxWidth: '100%', aspectRatio: 'auto' },
  md: { width: 520, height: 325, maxWidth: '100%', aspectRatio: 'auto' },
  lg: { width: 720, height: 450, maxWidth: '100%', aspectRatio: 'auto' },
  xl: { width: 960, height: 600, maxWidth: '100%', aspectRatio: 'auto' },
  'phone-portrait': {
    width: 360,
    height: 640,
    maxWidth: '100%',
    maxHeight: '100%',
    aspectRatio: '9 / 16',
  },
  tablet: {
    width: 680,
    height: 500,
    maxWidth: '100%',
    maxHeight: '100%',
    aspectRatio: '4 / 3',
  },
  'desktop-full': {
    width: '100%',
    height: '100%',
    maxWidth: 'none',
    maxHeight: 'none',
    aspectRatio: 'auto',
  },
  full: {
    width: '100%',
    height: '100%',
    maxWidth: 'none',
    maxHeight: 'none',
    aspectRatio: 'auto',
  },
};

function toCssUnit(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return `${Math.max(96, Math.round(value))}px`;
  }
  return String(value);
}

/**
 * Resolves 'auto' into 'phone-portrait' on portrait mobile screens,
 * 'tablet' on mid-size screens, or 'desktop-full' on widescreen desktop displays.
 */
export function resolveLeaderboardDevicePreset(container) {
  if (typeof window === 'undefined') return 'desktop-full';
  const parent = container && container.parentElement;
  const w = parent && parent.clientWidth > 0 ? parent.clientWidth : window.innerWidth;
  const h = parent && parent.clientHeight > 0 ? parent.clientHeight : window.innerHeight;
  if (h > w * 1.05 || w < 560) return 'phone-portrait';
  if (w < 920) return 'tablet';
  return 'desktop-full';
}

export function applyLeaderboardLoading3DSize(container, size = 'auto') {
  if (!container) {
    throw new Error('applyLeaderboardLoading3DSize requires a valid DOM container element.');
  }

  let width = '100%';
  let height = '100%';
  let maxWidth = '100%';
  let maxHeight = '100%';
  let aspectRatio = 'auto';
  let scale = 1;
  let preset = 'auto';

  if (typeof size === 'string') {
    const resolved = size === 'auto' ? resolveLeaderboardDevicePreset(container) : size;
    const entry =
      LEADERBOARD_LOADING_SIZE_PRESETS[resolved] || LEADERBOARD_LOADING_SIZE_PRESETS['desktop-full'];
    preset = size === 'auto' ? 'auto' : resolved;
    width = entry.width;
    height = entry.height;
    maxWidth = entry.maxWidth ?? '100%';
    maxHeight = entry.maxHeight ?? '100%';
    aspectRatio = entry.aspectRatio ?? 'auto';
  } else if (typeof size === 'number' && Number.isFinite(size)) {
    preset = 'custom';
    scale = Math.max(0.25, Math.min(3.0, size));
    width = Math.round(LEADERBOARD_LOADING_SIZE_PRESETS.md.width * scale);
    height = Math.round(LEADERBOARD_LOADING_SIZE_PRESETS.md.height * scale);
  } else if (size && typeof size === 'object') {
    const requestedPreset = size.preset === 'auto' ? resolveLeaderboardDevicePreset(container) : size.preset;
    preset =
      size.preset === 'auto'
        ? 'auto'
        : requestedPreset && LEADERBOARD_LOADING_SIZE_PRESETS[requestedPreset]
          ? requestedPreset
          : 'custom';
    const base =
      LEADERBOARD_LOADING_SIZE_PRESETS[requestedPreset] || LEADERBOARD_LOADING_SIZE_PRESETS.md;
    scale = typeof size.scale === 'number' ? Math.max(0.25, Math.min(3.0, size.scale)) : 1;
    const rawW = size.width !== undefined ? size.width : base.width;
    const rawH = size.height !== undefined ? size.height : base.height;
    width = typeof rawW === 'number' ? Math.round(rawW * scale) : rawW;
    height = typeof rawH === 'number' ? Math.round(rawH * scale) : rawH;
    maxWidth = size.maxWidth ?? base.maxWidth ?? '100%';
    maxHeight = size.maxHeight ?? base.maxHeight ?? '100%';
    aspectRatio = size.aspectRatio ?? base.aspectRatio ?? 'auto';
  }

  container.style.width = toCssUnit(width);
  container.style.height = toCssUnit(height);
  container.style.maxWidth = maxWidth;
  container.style.maxHeight = maxHeight;
  container.style.aspectRatio = aspectRatio;
  container.style.boxSizing = 'border-box';
  container.style.flexShrink = '0';
  container.style.position = container.style.position || 'relative';
  container.style.transition = 'width 220ms ease, height 220ms ease';

  return {
    width,
    height,
    scale,
    preset,
    resolvedDevice: resolveLeaderboardDevicePreset(container),
  };
}

export function createLeaderboardLoading3DSizer(container, initialSize = 'auto') {
  let activePreset = typeof initialSize === 'string' ? initialSize : 'custom';
  let state = applyLeaderboardLoading3DSize(container, initialSize);
  const getBaseWidth = () =>
    typeof state.width === 'number' ? state.width : LEADERBOARD_LOADING_SIZE_PRESETS.md.width;
  const getBaseHeight = () =>
    typeof state.height === 'number' ? state.height : LEADERBOARD_LOADING_SIZE_PRESETS.md.height;
  let currentScale = state.scale || 1;

  const onResize = () => {
    if (activePreset === 'auto') {
      state = applyLeaderboardLoading3DSize(container, { preset: 'auto', scale: currentScale });
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', onResize);
  }

  return {
    setPreset: (presetName) => {
      activePreset = presetName;
      currentScale = 1;
      state = applyLeaderboardLoading3DSize(container, presetName);
      return state;
    },
    setDimensions: (width, height = Math.round(Number(width) * 0.625)) => {
      activePreset = 'custom';
      currentScale = 1;
      state = applyLeaderboardLoading3DSize(container, { width, height, scale: 1 });
      return state;
    },
    setScale: (multiplier) => {
      currentScale = Math.max(0.25, Math.min(3.0, Number(multiplier) || 1));
      if (activePreset === 'desktop-full' || activePreset === 'full') {
        activePreset = 'lg';
      }
      const base = LEADERBOARD_LOADING_SIZE_PRESETS[activePreset] || {
        width: getBaseWidth(),
        height: getBaseHeight(),
      };
      state = applyLeaderboardLoading3DSize(container, {
        preset: activePreset,
        width: typeof base.width === 'number' ? base.width : getBaseWidth(),
        height: typeof base.height === 'number' ? base.height : getBaseHeight(),
        scale: currentScale,
      });
      return state;
    },
    makeSmaller: (step = 0.2) => {
      currentScale = Math.max(0.25, currentScale - Math.abs(step));
      if (activePreset === 'desktop-full' || activePreset === 'full') {
        activePreset = 'lg';
      }
      const base = LEADERBOARD_LOADING_SIZE_PRESETS[activePreset] || {
        width: getBaseWidth(),
        height: getBaseHeight(),
      };
      state = applyLeaderboardLoading3DSize(container, {
        preset: activePreset,
        width: typeof base.width === 'number' ? base.width : getBaseWidth(),
        height: typeof base.height === 'number' ? base.height : getBaseHeight(),
        scale: currentScale,
      });
      return state;
    },
    makeBigger: (step = 0.2) => {
      currentScale = Math.min(3.0, currentScale + Math.abs(step));
      if (activePreset === 'desktop-full' || activePreset === 'full') {
        activePreset = 'lg';
      }
      const base = LEADERBOARD_LOADING_SIZE_PRESETS[activePreset] || {
        width: getBaseWidth(),
        height: getBaseHeight(),
      };
      state = applyLeaderboardLoading3DSize(container, {
        preset: activePreset,
        width: typeof base.width === 'number' ? base.width : getBaseWidth(),
        height: typeof base.height === 'number' ? base.height : getBaseHeight(),
        scale: currentScale,
      });
      return state;
    },
    getSize: () => ({ ...state, scale: currentScale }),
    destroy: () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', onResize);
      }
    },
  };
}
