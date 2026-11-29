# Question 94054 3D Emblem Widget

Self-contained, living 3D **Question 94054** widget featuring brushed titanium-bronze 3D typography, glowing electric-cyan neon circuit inlays, a luminous pearl orb on `i`, animated cosmic nebula shader, rotating HUD reticle rings, floating stardust sparks, and 5 motion modes.

## Quick Start

```js
import { createQuestionNumber3DWidget } from './question-number-3d-widget/question-number-3d.js';
import { createQuestionNumber3DSizer } from './question-number-3d-widget/question-number-sizing.js';

const el = document.getElementById('question-3d');
const sizer = createQuestionNumber3DSizer(el, 'lg');

const widget = createQuestionNumber3DWidget(el, {
  title: 'Question',
  number: '94054',
  motionMode: 'nebula',
  background: 'transparent',
  showStudioFloor: false,
});

// Resize smaller or bigger at runtime:
// sizer.makeSmaller(0.2);
// sizer.makeBigger(0.2);
```

See **`HOW_TO_USE_README.txt`** for complete Vanilla JS, React, TypeScript, Game HUD, 2.5D image fallback, and sizing instructions.
