# Trivia Result 3D Widget

An active, living 3D result plaque for trivia and quiz apps. After a player picks an option, call `showResult(...)` to pop out or zoom out the 3D badge showing either:
- **`"Correct! +<points> Points"`** (Emerald-gold theme + sculpted 3D checkmark + celebratory chime)
- **`"Incorrect! The right answer was: <correctAnswer>"`** (Coral-crimson theme + sculpted 3D cross + tone)

## Quick Start

```js
import { createTriviaResult3DWidget } from './trivia-result-3d-widget/trivia-result-3d.js';

const widget = createTriviaResult3DWidget(document.getElementById('result-overlay'), {
  visible: false,
  background: 'transparent',
  showStudioFloor: false,
  entranceMotion: 'popOut', // 'popOut' | 'zoomOut' | 'flipIn' | 'dropBounce'
});

// When the player clicks an answer in your trivia app:
function onUserSelectOption(selected, rightAnswer, earnedPoints) {
  widget.showResult({
    isCorrect: selected === rightAnswer,
    points: earnedPoints,          // Renders "Correct! +150 Points"
    correctAnswer: rightAnswer,    // Renders "Incorrect! The right answer was: Jupiter"
    entranceMotion: 'popOut',
    playSound: true,
  });
}
```

See `HOW_TO_USE_README.txt` for full step-by-step Vanilla JS, React, and zero-dependency 2.5D instructions.
