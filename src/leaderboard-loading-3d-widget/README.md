# Leaderboard Loading 3D Widget

Self-contained, living Three.js **Leaderboard Loading** 3D holographic panel featuring a layered brushed-metal & dark-glass bezel, cyan-to-violet glowing neon rim tubes, a large pulsing **1 live** badge, manually scrollable rank rows (mouse wheel or draggable 3D violet scrollbar), holographic scanline, floating sparks, and 5 living motion modes.

## Quick Start

```js
import { createLeaderboardLoading3DWidget } from './leaderboard-loading-3d-widget/leaderboard-loading-3d.js';
import { createLeaderboardLoading3DSizer } from './leaderboard-loading-3d-widget/leaderboard-loading-sizing.js';

const el = document.getElementById('leaderboard-loader');
// Adapts automatically across Phone Portrait (9:16), Tablet, & Desktop Full Screen:
const sizer = createLeaderboardLoading3DSizer(el, 'auto');

const loader = createLeaderboardLoading3DWidget(el, {
  playersLabel: '2,006 players',
  liveLabel: '1 live',
  motionMode: 'stream',
  background: 'transparent',
  showStudioFloor: false,
});

// Switch device presets or resize at runtime:
// sizer.setPreset('phone-portrait');
// sizer.setPreset('desktop-full');
// sizer.makeSmaller(0.2);
// sizer.makeBigger(0.2);
```

See **`HOW_TO_USE_README.txt`** for complete Vanilla JS, React, TypeScript, Game HUD, 2.5D image fallback, and cross-device sizing instructions.
