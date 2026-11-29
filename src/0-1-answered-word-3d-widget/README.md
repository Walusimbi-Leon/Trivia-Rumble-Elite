# 0/1 Answered 3D Word Emblem Widget

Self-contained, living 3D **0/1 Answered** emblem widget featuring brushed titanium-bronze 3D typography, glowing electric-cyan neon circuit inlays, animated cosmic nebula shader, rotating HUD reticle rings, floating stardust sparks, and 5 motion modes.

## Quick Start

```js
import { createAnsweredWord3DWidget } from './0-1-answered-word-3d-widget/0-1-answered-word-3d.js';
import { createAnsweredWord3DSizer } from './0-1-answered-word-3d-widget/0-1-answered-word-sizing.js';

const el = document.getElementById('answered-3d');
const sizer = createAnsweredWord3DSizer(el, 'lg');

const widget = createAnsweredWord3DWidget(el, {
  word: '0/1 Answered',
  motionMode: 'nebula',
  background: 'transparent',
  showStudioFloor: false,
});

// Resize smaller or bigger at runtime:
// sizer.makeSmaller(0.2);
// sizer.makeBigger(0.2);
```

See **`HOW_TO_USE_README.txt`** for complete Vanilla JS, React, TypeScript, Game HUD, 2.5D image fallback, and sizing instructions.
