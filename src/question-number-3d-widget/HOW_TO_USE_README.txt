================================================================================
QUESTION 94054 3D EMBLEM WIDGET - HOW TO USE & INTEGRATION GUIDE
================================================================================

Thank you for using the Question 94054 3D Emblem Widget.
This self-contained folder contains the living, animated 3D "Question 94054"
emblem (brushed titanium & bronze metallic 3D typography with glowing electric-
cyan neon circuit inlays, glowing orb dot on "i", rotating cosmic HUD reticle
rings, animated nebula backdrop, and floating golden/cyan stardust) along with
every code file needed to drop it into any web app, trivia platform, or game.

--------------------------------------------------------------------------------
1. FOLDER CONTENTS
--------------------------------------------------------------------------------

  HOW_TO_USE_README.txt             -> This plain-text integration & sizing guide.
  README.md                         -> Quick-reference Markdown guide.
  question-number-3d.js             -> Full interactive Three.js 3D scene
                                       (extruded brushed-titanium 3D letters &
                                       digits, glowing neon cyan circuit tubes,
                                       cosmic nebula shader, rotating HUD rings,
                                       floating bokeh sparks, click surge, and
                                       5 living motion modes).
  question-number-3d.d.ts           -> TypeScript types for question-number-3d.js.
  QuestionNumber3DWidget.tsx        -> Drop-in React component wrapper.
  question-number-image-widget.js   -> Zero-dependency 2.5D animated image widget
                                       using assets/question-number-badge.jfif
                                       with live stardust sparks, metallic sheen,
                                       and motion (no Three.js required).
  question-number-image-widget.d.ts -> TypeScript types for the 2.5D image widget.
  question-number-sizing.js         -> Dedicated sizing helper file for making
                                       this 3D smaller or bigger or fitting it
                                       into any app slot, header, or game HUD.
  question-number-sizing.d.ts       -> TypeScript types for the sizing file.
  assets/question-number-badge.jfif -> Original 3D Question 94054 image.
  example.html                      -> Ready-to-run standalone HTML demo page.


--------------------------------------------------------------------------------
2. LIVING MOTION & INTERACTIVE FEATURES
--------------------------------------------------------------------------------

  * 5 Continuous Living Motion Modes:
    - 'nebula' : Default cosmic float, traveling electric-cyan circuit pulse
                 across all letters & digits, rotating HUD reticles, and
                 drifting cyan/gold stardust.
    - 'pulse'  : Energetic rhythmic pulse through the neon inlays and digits.
    - 'wave'   : Smooth 3D harmonic wave cascading across every character.
    - 'orbit'  : Dynamic 3D showcase gimbal orbit & counter-rotating HUD rings.
    - 'tilt'   : Cursor-reactive 3D parallax tilt following the user's pointer.

  * Dynamic Question Numbers & Titles:
    - Defaults to "Question 94054" on a single unified 3D line.
    - Call emblem.setNumber("94055") or emblem.setTitle("Round") at any time to
      update the 3D sculpted text live in your quiz or game!

  * Hover & Click Anywhere on the Emblem:
    - Hovering individual 3D letters or digits lifts and illuminates them.
    - Clicking anywhere fires an electric cyan surge ripple + spark burst and
      plays a clean Web Audio harmonic chime.
  * Drag with Mouse / Touch:
    - Smoothly orbits the 3D camera around the emblem.


--------------------------------------------------------------------------------
3. OPTION A: ADD TO ANY VANILLA JS / HTML APP OR GAME (NO BUNDLER)
--------------------------------------------------------------------------------

Step 1: Copy the entire "question-number-3d-widget" folder into your project
        directory (next to index.html or inside your public/static folder).

Step 2: Add a container element where the 3D emblem should appear (e.g., quiz
        header, question reveal banner, or game lobby):

  <div id="question-3d" style="width: 720px; height: 405px;"></div>

Step 3: If you do not use npm/Vite, add Three.js via an importmap in <head>:

  <script type="importmap">
    {
      "imports": {
        "three": "https://cdn.jsdelivr.net/npm/three@0.174.0/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.174.0/examples/jsm/"
      }
    }
  </script>

Step 4: Mount the living 3D emblem inside a <script type="module">:

  <script type="module">
    import { createQuestionNumber3DWidget } from './question-number-3d-widget/question-number-3d.js';

    const emblem = createQuestionNumber3DWidget(document.getElementById('question-3d'), {
      title: 'Question',          // Word label on the left (default: 'Question')
      number: '94054',            // Number on the same line (default: '94054')
      motionMode: 'nebula',       // 'nebula' | 'pulse' | 'wave' | 'orbit' | 'tilt'
      speed: 1.0,                 // Animation speed multiplier (0.25 - 2.5)
      intensity: 1.0,             // Motion & glow intensity (0.25 - 2.2)
      background: 'transparent',  // Use 'transparent' over custom app/game backgrounds
      showStudioFloor: false,     // Hide floor plane when overlaying on your UI
      enableOrbit: true,          // Allow drag-to-orbit camera
      enableSoundFeedback: true,  // Play sci-fi surge chime on click
      masterVolume: 70,           // 0 - 100 audio level
      onClick: (event) => {
        console.log('Clicked char:', event.char);
      }
    });
  </script>


--------------------------------------------------------------------------------
4. OPTION B: ADD TO A BUNDLED APP OR GAME (REACT / VITE / NEXT.JS / TYPESCRIPT)
--------------------------------------------------------------------------------

Step 1: Install Three.js in your project if not already installed:

  npm install three
  npm install -D @types/three   (if using TypeScript)

Step 2: Copy the "question-number-3d-widget" folder into your "src/" folder.

Step 3 (React / Next.js): Render <QuestionNumber3DWidget /> inside any screen:

  import { QuestionNumber3DWidget } from './question-number-3d-widget/QuestionNumber3DWidget';

  export function QuestionBanner({ questionNumber }: { questionNumber: number }) {
    return (
      <div style={{ width: '100%', height: 360 }}>
        <QuestionNumber3DWidget
          title="Question"
          number={String(questionNumber)}
          motionMode="nebula"
          speed={1.0}
          intensity={1.0}
          background="transparent"
          showStudioFloor={false}
          masterVolume={75}
          onClick={() => console.log('Question emblem clicked')}
        />
      </div>
    );
  }


--------------------------------------------------------------------------------
5. OPTION C: ADD TO ANY GAME HUD / CANVAS OVERLAY (PHASER, THREE.JS, UNITY, GODOT)
--------------------------------------------------------------------------------

Mount the widget inside a transparent overlay <div> positioned above your game
canvas so the living 3D question number floats over your game scene:

  <div style="position: relative; width: 100vw; height: 100vh;">
    <canvas id="game-canvas"></canvas>
    <div
      id="question-hud-banner"
      style="position: absolute; top: 20px; left: 50%; transform: translateX(-50%); width: 520px; height: 292px; z-index: 20;"
    ></div>
  </div>

Update the question number dynamically when advancing rounds in your game:

  emblem.setNumber('94055');      // Rebuilds 3D digits with cyan energy surge
  emblem.pulse();                 // Fires electric cyan ripple & audio chime
  emblem.setMotionMode('pulse');  // Switch to rhythmic pulse mode


--------------------------------------------------------------------------------
6. OPTION D: ZERO-DEPENDENCY 2.5D IMAGE MODE (NO THREE.JS REQUIRED)
--------------------------------------------------------------------------------

If your project does not use Three.js, use "question-number-image-widget.js"
with "assets/question-number-badge.jfif". It animates the original image with
continuous 3D motion, floating cyan & golden stardust sparks, sweeping metallic
sheen, cursor parallax tilt, and click audio feedback:

  import { createQuestionNumberImageWidget } from './question-number-3d-widget/question-number-image-widget.js';

  const card = createQuestionNumberImageWidget(document.getElementById('question-3d'), {
    imageSrc: './question-number-3d-widget/assets/question-number-badge.jfif',
    motionMode: 'nebula',   // 'nebula' | 'pulse' | 'wave' | 'orbit' | 'tilt'
    speed: 1.0,
    intensity: 1.0,
    enableSoundFeedback: true,
    onClick: () => console.log('Question card clicked!'),
  });


--------------------------------------------------------------------------------
7. CONTROLLER API & CLEANUP
--------------------------------------------------------------------------------

"createQuestionNumber3DWidget(...)" returns a controller with these methods:

  emblem.setTitle(title)          -> Update inline word label (default: 'Question')
  emblem.setNumber(number)        -> Update inline digits (default: '94054')
  emblem.setMotionMode(mode)      -> 'nebula' | 'pulse' | 'wave' | 'orbit' | 'tilt'
  emblem.setSpeed(multiplier)     -> Animation speed (0.25 - 2.5)
  emblem.setIntensity(multiplier) -> Motion & glow amplitude (0.25 - 2.2)
  emblem.setAudioEnabled(bool)    -> Enable/disable Web Audio click surge chime
  emblem.setMasterVolume(percent) -> Set audio level (0 - 100)
  emblem.pulse(charIndex)         -> Programmatically fire surge ripple & chime
  emblem.resetCamera()            -> Smoothly reset 3D orbit camera
  emblem.destroy()                -> Clean up WebGL resources & listeners

Always call "emblem.destroy()" when unmounting or changing game scenes.


--------------------------------------------------------------------------------
8. HOW THE SIZING FILE WORKS (question-number-sizing.js)
--------------------------------------------------------------------------------

The dedicated sizing file "question-number-sizing.js" controls the width and
height of the widget container so you can make this 3D smaller or bigger at any
time without writing manual CSS. Both the Three.js 3D widget and the 2.5D image
widget automatically detect container size changes via ResizeObserver and refit
cleanly.

Available Size Presets:
  * 'xs'   -> 220 x 124 px  (compact navbar badge or mini HUD indicator)
  * 'sm'   -> 340 x 192 px  (sidebar card or compact quiz header)
  * 'md'   -> 520 x 292 px  (default balanced question banner)
  * 'lg'   -> 720 x 405 px  (featured trivia prompt / modal header)
  * 'xl'   -> 960 x 540 px  (large hero presentation stage)
  * 'full' -> 100% x 100%   (fills its parent container completely)

Method 1 — Set an initial size with "applyQuestionNumber3DSize(container, size)":

  import { applyQuestionNumber3DSize } from './question-number-3d-widget/question-number-sizing.js';
  import { createQuestionNumber3DWidget } from './question-number-3d-widget/question-number-3d.js';

  const slot = document.getElementById('question-3d');

  // Option A: Use a preset name ('xs', 'sm', 'md', 'lg', 'xl', 'full')
  applyQuestionNumber3DSize(slot, 'lg');

  // Option B: Use a scale number (e.g., 0.6 = smaller, 1.5 = bigger)
  applyQuestionNumber3DSize(slot, 0.75);

  // Option C: Pass custom pixel dimensions
  applyQuestionNumber3DSize(slot, { width: 640, height: 360 });

  // Then mount the 3D widget inside the sized slot:
  createQuestionNumber3DWidget(slot, { background: 'transparent', showStudioFloor: false });

Method 2 — Resize smaller or bigger dynamically at runtime with
           "createQuestionNumber3DSizer(container, initialSize)":

  import { createQuestionNumber3DSizer } from './question-number-3d-widget/question-number-sizing.js';

  const sizer = createQuestionNumber3DSizer(slot, 'md');

  // Make it smaller or bigger in steps (default step is 0.2 = 20%):
  sizer.makeSmaller(0.2);        // Shrinks container by 20% (min scale 0.25x)
  sizer.makeBigger(0.2);         // Enlarges container by 20% (max scale 3.0x)

  // Jump to an exact scale, preset, or pixel dimensions:
  sizer.setScale(1.4);           // 1.4x bigger than initial size
  sizer.setPreset('sm');         // Switch to small 340x192 preset
  sizer.setDimensions(800, 450); // Set exact custom width & height in px
  console.log(sizer.getSize());  // Returns { width, height, scale, preset }


--------------------------------------------------------------------------------
9. RUNNING THE EXAMPLE LOCALLY
--------------------------------------------------------------------------------

Serve the folder over a local HTTP server (ES modules require HTTP):

  npx serve .
  (or: python3 -m http.server 8080)

Then open http://localhost:8080/example.html in your browser.
================================================================================
