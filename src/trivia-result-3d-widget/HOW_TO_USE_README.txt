================================================================================
TRIVIA RESULT 3D WIDGET - HOW TO USE & INTEGRATION GUIDE (TRIVIA / QUIZ APPS)
================================================================================

Thank you for using the Trivia Result 3D Widget.
This folder contains the living, animated 3D trivia result plaque and all code
needed to drop it into your trivia or quiz app.

It is built specifically for what happens AFTER the player selects an answer:
  1. It stays hidden until you call showResult(...), or overlays on your UI.
  2. On reveal, it pops out / zooms out / flips in / drops with a spring bounce,
     then stays alive with smooth levitation, glowing rim pulse, and orbiting gems.
  3. It automatically displays your app's dynamic values:
       * Correct:   "Correct! +<your points> Points"
       * Incorrect: "Incorrect! The right answer was: <your right answer>"

--------------------------------------------------------------------------------
1. FOLDER CONTENTS
--------------------------------------------------------------------------------

  HOW_TO_USE_README.txt          -> This step-by-step plain-text guide.
  README.md                      -> Quick-reference Markdown guide.
  trivia-result-3d.js            -> Full Three.js 3D plaque + Checkmark/Cross
                                    medallion + 4 entrance motions + sound FX.
  trivia-result-3d.d.ts          -> TypeScript definitions for trivia-result-3d.js.
  TriviaResult3DWidget.tsx       -> Drop-in React component wrapper.
  trivia-result-image-widget.js  -> Zero-dependency 2.5D version (no Three.js needed).
  trivia-result-image-widget.d.ts-> TypeScript types for the 2.5D version.
  trivia-result-sizing.js        -> Dedicated sizing helper for button/card
                                    presets and resizing smaller or bigger.
  trivia-result-sizing.d.ts      -> TypeScript types for trivia-result-sizing.js.
  example.html                   -> Complete runnable 4-option trivia demo.


--------------------------------------------------------------------------------
2. ENTRANCE MOTIONS & LIVING ANIMATION
--------------------------------------------------------------------------------

Choose any entrance motion when the player clicks an answer:

  * "popOut"     -> Springs forward from small scale with playful overshoot.
  * "zoomOut"    -> Starts large & close to the camera, swooping back into focus.
  * "flipIn"     -> Spins 360 degrees into view while scaling up.
  * "dropBounce" -> Drops from the top with an elastic bounce.

Once revealed, the 3D plaque remains alive:
  - Gentle hovering float & tilt (also follows mouse hover!)
  - Pulsing neon status bezel (Emerald-Gold for Correct, Coral-Crimson for Incorrect)
  - Bobbing 3D Checkmark or Cross medallion + 6 orbiting 3D sparkle gems


--------------------------------------------------------------------------------
3. OPTION A: ADD TO ANY VANILLA HTML / JAVASCRIPT TRIVIA APP
--------------------------------------------------------------------------------

Step 1: Copy the "trivia-result-3d-widget" folder into your trivia app folder.

Step 2: Create an overlay container <div> where the 3D result should appear:

  <div id="trivia-result-overlay" style="width: 100%; height: 380px;"></div>

Step 3: If your project does not use npm/Vite, add Three.js via importmap in <head>:

  <script type="importmap">
    {
      "imports": {
        "three": "https://cdn.jsdelivr.net/npm/three@0.174.0/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.174.0/examples/jsm/"
      }
    }
  </script>

Step 4: Mount the widget once and call showResult(...) when the user answers:

  <script type="module">
    import { createTriviaResult3DWidget } from './trivia-result-3d-widget/trivia-result-3d.js';

    const container = document.getElementById('trivia-result-overlay');
    const result3D = createTriviaResult3DWidget(container, {
      visible: false,            // Stay hidden until user picks an option
      background: 'transparent', // Blends cleanly over your trivia screen
      showStudioFloor: false,
      entranceMotion: 'popOut',
      enableSoundFeedback: true, // Plays chime on correct, soft tone on incorrect
    });

    // Call this function when the player clicks an answer button:
    function handleOptionSelected(selectedOption, question) {
      const isCorrect = selectedOption === question.correctAnswer;

      result3D.showResult({
        isCorrect: isCorrect,
        // Your app plugs in its own points & right answer here:
        points: question.points,                 // e.g. 150 -> "Correct! +150 Points"
        pointsLabel: 'Points',                   // Or 'pts', 'XP', etc.
        correctAnswer: question.correctAnswer,   // e.g. "Jupiter"
        entranceMotion: isCorrect ? 'popOut' : 'zoomOut',
        playSound: true,
      });
    }

    // When moving to the next trivia question:
    function goToNextQuestion() {
      result3D.hide();
    }
  </script>


--------------------------------------------------------------------------------
4. OPTION B: ADD TO A REACT / NEXT.JS / VITE TRIVIA APP
--------------------------------------------------------------------------------

Step 1: Install Three.js in your React project:
  npm install three
  npm install -D @types/three   (if using TypeScript)

Step 2: Copy the "trivia-result-3d-widget" folder into your "src/" folder.

Step 3: Render <TriviaResult3DWidget /> inside your trivia result modal or stage:

  import { useState } from 'react';
  import { TriviaResult3DWidget } from './trivia-result-3d-widget/TriviaResult3DWidget';

  export function TriviaScreen({ question }) {
    const [answerResult, setAnswerResult] = useState<{
      isCorrect: boolean;
      questionId: number;
    } | null>(null);

    const handlePick = (option: string) => {
      setAnswerResult({
        isCorrect: option === question.correctAnswer,
        questionId: question.id,
      });
    };

    return (
      <div>
        {/* Your trivia question & answer buttons */}
        {answerResult && (
          <div style={{ width: '100%', height: 380 }}>
            <TriviaResult3DWidget
              visible={true}
              resultKey={answerResult.questionId}
              isCorrect={answerResult.isCorrect}
              points={question.points}
              pointsLabel="Points"
              correctAnswer={question.correctAnswer}
              entranceMotion={answerResult.isCorrect ? 'popOut' : 'zoomOut'}
              background="transparent"
              showStudioFloor={false}
              enableSoundFeedback={true}
            />
          </div>
        )}
      </div>
    );
  }


--------------------------------------------------------------------------------
5. CUSTOMIZING HOW POINTS OR MESSAGES RENDER
--------------------------------------------------------------------------------

Your trivia app already calculates points and knows the right answer. You can
pass them in whichever format your app uses:

  1) Standard numeric points:
     points: 200, pointsLabel: 'Points'  -->  "Correct! +200 Points"

  2) Custom unit (XP, Coins, Stars):
     points: 50, pointsLabel: 'XP'       -->  "Correct! +50 XP"

  3) Pre-formatted points string from your app:
     points: '+350 Bonus Points'         -->  "Correct! +350 Bonus Points"

  4) Full custom text override (if your app builds the entire string itself):
     customText: 'Correct! +500 Streak Points!'

  5) Incorrect answer replacement:
     incorrectPrefix: 'Incorrect! The right answer was:'
     correctAnswer: 'Mount Kilimanjaro'
     --> Displays "Incorrect! The right answer was:" above "Mount Kilimanjaro"


--------------------------------------------------------------------------------
6. OPTION C: ZERO-DEPENDENCY 2.5D MODE (NO THREE.JS REQUIRED)
--------------------------------------------------------------------------------

If you want a lightweight version with zero external libraries, import
"trivia-result-image-widget.js". It supports the exact same showResult(...) API:

  import { createTriviaResultImageWidget } from './trivia-result-3d-widget/trivia-result-image-widget.js';

  const card3D = createTriviaResultImageWidget(document.getElementById('overlay'), {
    visible: false,
    entranceMotion: 'popOut',
  });

  card3D.showResult({
    isCorrect: false,
    correctAnswer: 'Paris',
    points: 100,
  });


--------------------------------------------------------------------------------
7. CONTROLLER API REFERENCE
--------------------------------------------------------------------------------

  widget.showResult({ isCorrect, points, pointsLabel, correctAnswer,
                      incorrectPrefix, subCaption, customText,
                      entranceMotion, playSound })
  widget.hide()                   -> Smoothly hides the 3D plaque for next question
  widget.replayEntrance(motion?)  -> Re-triggers popOut / zoomOut / flipIn / dropBounce
  widget.setEntranceMotion(m)     -> Changes default entrance animation
  widget.setSpeed(multiplier)     -> Adjusts idle & entrance speed (0.3 - 2.5)
  widget.setAudioEnabled(boolean) -> Enable/disable sound effects
  widget.setMasterVolume(0-100)   -> Set sound effect volume
  widget.resetCamera()            -> Reset 3D camera orbit angle
  widget.destroy()                -> Clean up WebGL & event listeners

Always call "widget.destroy()" when unmounting the view or ending the quiz.


--------------------------------------------------------------------------------
8. SIZING FOR TRIVIA CARDS & OVERLAYS (trivia-result-sizing.js)
--------------------------------------------------------------------------------

Use "trivia-result-sizing.js" to fit the 3D Trivia Result plaque cleanly inside
a mobile quiz card, compact feedback strip, or full-screen overlay.

Available presets:
  * 'xs'   -> 220 x 145 px (compact inline feedback badge)
  * 'sm'   -> 320 x 210 px (mobile trivia card slot)
  * 'md'   -> 460 x 300 px (default desktop quiz modal)
  * 'lg'   -> 620 x 400 px (large stage card)
  * 'xl'   -> 780 x 500 px (hero overlay)
  * 'full' -> 100% x 100% (fills parent container)

Example 1 — Size for your trivia app layout before mounting:

  import { applyTriviaResult3DSize } from './trivia-result-3d-widget/trivia-result-sizing.js';
  import { createTriviaResult3DWidget } from './trivia-result-3d-widget/trivia-result-3d.js';

  const overlay = document.getElementById('trivia-result-overlay');
  applyTriviaResult3DSize(overlay, 'sm'); // Or { width: 340, height: 220 } or 0.75
  createTriviaResult3DWidget(overlay, { background: 'transparent', showStudioFloor: false });

Example 2 — Dynamically resize smaller or bigger:

  import { createTriviaResult3DSizer } from './trivia-result-3d-widget/trivia-result-sizing.js';

  const sizer = createTriviaResult3DSizer(overlay, 'md');
  sizer.makeSmaller(0.2);        // Shrinks by 20%
  sizer.makeBigger(0.2);         // Enlarges by 20%
  sizer.setScale(0.8);           // 80% scale
  sizer.setPreset('sm');         // Switch to mobile quiz size
  sizer.setDimensions(360, 234); // Exact pixel width & height


--------------------------------------------------------------------------------
9. RUNNING THE INCLUDED EXAMPLE LOCALLY
--------------------------------------------------------------------------------

Serve the folder with any local static server:

  npx serve .
  (or: python3 -m http.server 8080)

Open http://localhost:8080/example.html and click any of the 4 trivia buttons!
================================================================================
