# History 3D Word Emblem Widget

Self-contained, living 3D **History** word widget featuring brushed titanium-bronze 3D typography, glowing electric-cyan neon circuit inlays, a luminous pearl orb on `i`, animated cosmic nebula shader, rotating HUD reticle rings, floating stardust sparks, and 5 motion modes.

## Quick Start

```js
import { createHistoryWord3DWidget } from './history-word-3d-widget/history-word-3d.js';
import { createHistoryWord3DSizer } from './history-word-3d-widget/history-word-sizing.js';

const el = document.getElementById('history-3d');
const sizer = createHistoryWord3DSizer(el, 'lg');

const widget = createHistoryWord3DWidget(el, {
  word: 'History',
  motionMode: 'nebula',
  background: 'transparent',
  showStudioFloor: false,
});

// Resize smaller or bigger at runtime:
// sizer.makeSmaller(0.2);
// sizer.makeBigger(0.2);
```

See **`HOW_TO_USE_README.txt`** for complete Vanilla JS, React, TypeScript, Game HUD, 2.5D image fallback, and sizing instructions.
