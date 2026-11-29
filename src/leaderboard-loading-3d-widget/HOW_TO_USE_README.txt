================================================================================
LEADERBOARD LOADING 3D WIDGET - HOW TO USE & INTEGRATION GUIDE
================================================================================

Thank you for using the Leaderboard Loading 3D Widget.
This self-contained folder turns the 3D holographic Leaderboard panel into an
active, living loading screen for any app or game — featuring a layered 3D
brushed-metal & dark-glass bezel, dual cyan-to-violet glowing neon rim tubes,
smoothly streaming leaderboard rows, an animated 3D violet scrollbar thumb,
sweeping holographic scanline, loading progress bar support, and floating
cyan/gold cyber particles.

--------------------------------------------------------------------------------
1. FOLDER CONTENTS
--------------------------------------------------------------------------------

  HOW_TO_USE_README.txt                -> This plain-text integration & sizing guide.
  README.md                            -> Quick-reference Markdown guide.
  leaderboard-loading-3d.js            -> Full interactive Three.js 3D holographic
                                          loading scene (3D bezel, neon rim tubes,
                                          streaming rank rows, scanline, 3D scrollbar,
                                          cyber sparks, click sync pulse, 5 modes).
  leaderboard-loading-3d.d.ts          -> TypeScript types for leaderboard-loading-3d.js.
  LeaderboardLoading3DWidget.tsx       -> Drop-in React component wrapper.
  leaderboard-loading-image-widget.js  -> Zero-dependency 2.5D animated image widget
                                          using assets/leaderboard-loading-badge.jfif
                                          with sweeping scanline, loading bar,
                                          floating sparks, and motion (no Three.js).
  leaderboard-loading-image-widget.d.ts-> TypeScript types for the 2.5D image widget.
  leaderboard-loading-sizing.js        -> Dedicated sizing helper file for making this
                                          3D smaller or bigger or fitting it into any
                                          loading screen, modal, or game HUD.
  leaderboard-loading-sizing.d.ts      -> TypeScript types for the sizing file.
  assets/leaderboard-loading-badge.jfif-> Reference 3D holographic leaderboard image.
  example.html                         -> Ready-to-run standalone HTML demo page.


--------------------------------------------------------------------------------
2. LIVING LOADING MOTION & INTERACTIVE FEATURES
--------------------------------------------------------------------------------

  * 5 Continuous Living Motion Modes:
    - 'stream' : Default holographic float with glowing cyan scanline, pulsing
                 green live indicator, and manual row scrolling.
    - 'scan'   : Active holographic radar scanline sweeping through the glass.
    - 'pulse'  : Rhythmic neon heartbeat through the cyan/violet frame & sparks.
    - 'orbit'  : Smooth 3D showcase gimbal tilt revealing the multi-layer frame.
    - 'tilt'   : Cursor-reactive 3D parallax tilt following the user's pointer.

  * Manual Scrolling & Prominent "1 live" Header:
    - Rows do NOT auto-scroll on their own. Scroll manually with the mouse wheel
      or trackpad over the 3D panel, by dragging the 3D violet scrollbar thumb,
      or via loader.scrollBy(px) / loader.setScrollRatio(0..1).
    - Header shows "2,006 players • ● 1 live" with a large, prominent live badge.

  * Click & Drag Interaction:
    - Clicking the hologram triggers a cyan/violet sync surge & Web Audio chime.
    - Dragging the violet scrollbar scrolls the list; dragging the frame orbits.


--------------------------------------------------------------------------------
3. OPTION A: ADD TO ANY VANILLA JS / HTML APP OR GAME (NO BUNDLER)
--------------------------------------------------------------------------------

Step 1: Copy the entire "leaderboard-loading-3d-widget" folder into your project
        directory (next to index.html or inside your public/static folder).

Step 2: Add a container element where the loading 3D should appear (e.g., an
        app splash overlay, leaderboard fetch screen, or match lobby):

  <div id="leaderboard-loader" style="width: 720px; height: 450px;"></div>

Step 3: If you do not use npm/Vite, add Three.js via an importmap in <head>:

  <script type="importmap">
    {
      "imports": {
        "three": "https://cdn.jsdelivr.net/npm/three@0.174.0/build/three.module.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.174.0/examples/jsm/"
      }
    }
  </script>

Step 4: Mount the living 3D loading widget inside a <script type="module">:

  <script type="module">
    import { createLeaderboardLoading3DWidget } from './leaderboard-loading-3d-widget/leaderboard-loading-3d.js';

    const loader = createLeaderboardLoading3DWidget(
      document.getElementById('leaderboard-loader'),
      {
        title: 'Leaderboard',
        loadingText: 'Loading',       // Shown in header while loading
        progress: null,               // null = continuous sweep, or 0 - 100
        yourRank: '#95',
        yourPoints: '1,832 pts',
        motionMode: 'stream',         // 'stream' | 'scan' | 'pulse' | 'orbit' | 'tilt'
        speed: 1.0,
        intensity: 1.0,
        background: 'transparent',    // Use 'transparent' over app overlays
        showStudioFloor: false,
        enableOrbit: true,
        enableSoundFeedback: true,
        masterVolume: 70,
      }
    );

    // Example: Update progress as your API / game assets load
    loader.setProgress(65);
    // When finished loading, destroy cleanly:
    // loader.destroy();
  </script>


--------------------------------------------------------------------------------
4. OPTION B: ADD TO A BUNDLED APP OR GAME (REACT / VITE / NEXT.JS / TYPESCRIPT)
--------------------------------------------------------------------------------

Step 1: Install Three.js in your project if not already installed:

  npm install three
  npm install -D @types/three   (if using TypeScript)

Step 2: Copy the "leaderboard-loading-3d-widget" folder into your "src/" folder.

Step 3 (React / Next.js): Render <LeaderboardLoading3DWidget /> while loading:

  import { LeaderboardLoading3DWidget } from './leaderboard-loading-3d-widget/LeaderboardLoading3DWidget';

  export function LeaderboardLoadingScreen({ progress }: { progress: number | null }) {
    return (
      <div style={{ width: '100%', height: 440 }}>
        <LeaderboardLoading3DWidget
          loadingText="Loading Rankings"
          progress={progress}
          yourRank="#95"
          yourPoints="1,832 pts"
          motionMode="stream"
          background="transparent"
          showStudioFloor={false}
          masterVolume={75}
        />
      </div>
    );
  }


--------------------------------------------------------------------------------
5. OPTION C: ADD TO ANY GAME LOADING OVERLAY (PHASER, THREE.JS, UNITY, GODOT)
--------------------------------------------------------------------------------

Mount the widget inside a centered overlay <div> over your game canvas during
matchmaking or leaderboard sync, then call loader.destroy() once ready:

  <div id="loading-screen" style="position: fixed; inset: 0; display: grid; place-items: center; background: rgba(5, 8, 18, 0.9); z-index: 50;">
    <div id="leaderboard-loader" style="width: 720px; height: 450px;"></div>
  </div>


--------------------------------------------------------------------------------
6. OPTION D: ZERO-DEPENDENCY 2.5D IMAGE MODE (NO THREE.JS REQUIRED)
--------------------------------------------------------------------------------

If your project does not use Three.js, use "leaderboard-loading-image-widget.js"
with "assets/leaderboard-loading-badge.jfif". It animates the holographic panel
with continuous 3D motion, sweeping loading scanline, bottom progress bar,
rising cyan/gold/violet sparks, cursor tilt, and click audio feedback:

  import { createLeaderboardLoadingImageWidget } from './leaderboard-loading-3d-widget/leaderboard-loading-image-widget.js';

  const card = createLeaderboardLoadingImageWidget(document.getElementById('leaderboard-loader'), {
    imageSrc: './leaderboard-loading-3d-widget/assets/leaderboard-loading-badge.jfif',
    loadingText: 'Loading Leaderboard...',
    motionMode: 'stream',
    speed: 1.0,
    intensity: 1.0,
    enableSoundFeedback: true,
  });


--------------------------------------------------------------------------------
7. CONTROLLER API & CLEANUP
--------------------------------------------------------------------------------

"createLeaderboardLoading3DWidget(...)" returns a controller with these methods:

  loader.setPlayersLabel(label)   -> Update header players text (e.g. '2,006 players')
  loader.setLiveLabel(label)      -> Update large green live badge (e.g. '1 live')
  loader.setScroll(offsetPx)      -> Scroll leaderboard manually to pixel offset
  loader.setScrollRatio(0..1)     -> Scroll manually by 0.0 (top) to 1.0 (bottom)
  loader.scrollBy(deltaPx)        -> Scroll manually by relative pixel delta
  loader.getScrollState()         -> Read { offset, maxScroll, ratio }
  loader.setProgress(pct | null)  -> Set 0-100 progress bar or null for sweep
  loader.setYourRank(rank, pts)   -> Update bottom sticky "Your rank" footer
  loader.setPlayers(playersArray) -> Replace displayed leaderboard rows
  loader.setMotionMode(mode)      -> 'stream' | 'scan' | 'pulse' | 'orbit' | 'tilt'
  loader.setSpeed(multiplier)     -> Animation speed (0.25 - 2.5)
  loader.setIntensity(multiplier) -> Motion & glow amplitude (0.25 - 2.2)
  loader.setAudioEnabled(bool)    -> Enable/disable Web Audio click chime
  loader.setMasterVolume(percent) -> Set audio level (0 - 100)
  loader.pulse()                  -> Trigger cyan-violet sync pulse & chime
  loader.resetCamera()            -> Smoothly reset 3D orbit camera
  loader.destroy()                -> Clean up WebGL resources & listeners

Always call "loader.destroy()" when loading completes or when unmounting.


--------------------------------------------------------------------------------
8. HOW THE SIZING FILE WORKS (leaderboard-loading-sizing.js)
--------------------------------------------------------------------------------

The dedicated sizing file "leaderboard-loading-sizing.js" adapts the 3D widget
across ANY screen size — from narrow Phone Portrait screens (9:16) to Tablet
screens and Desktop Full Screens (100% x 100%) — and lets you make the 3D
smaller or bigger at any time.

Both the Three.js 3D widget and the 2.5D image widget watch container size
changes via ResizeObserver and automatically recalculate 3D camera distance and
aspect framing so the entire Leaderboard never clips on narrow portrait phones
or looks too small on wide desktop monitors.

Available Device & Size Presets:
  * 'auto'           -> Automatically switches between 'phone-portrait',
                        'tablet', and 'desktop-full' based on screen size
                        and window resizes (Recommended for apps!).
  * 'phone-portrait' -> 360 x 640 px (9:16 mobile portrait, fluid max 100%)
  * 'tablet'         -> 680 x 500 px (4:3 tablet view, fluid max 100%)
  * 'desktop-full'   -> 100% x 100% (fills full desktop viewport)
  * 'xs'             -> 220 x 138 px  (compact corner loading badge)
  * 'sm'             -> 340 x 212 px  (sidebar card or compact widget)
  * 'md'             -> 520 x 325 px  (balanced loading card)
  * 'lg'             -> 720 x 450 px  (featured modal loading overlay)
  * 'xl'             -> 960 x 600 px  (large stage presentation)
  * 'full'           -> 100% x 100%   (fills its parent container completely)

Method 1 — Set responsive cross-device size with "applyLeaderboardLoading3DSize":

  import { applyLeaderboardLoading3DSize } from './leaderboard-loading-3d-widget/leaderboard-loading-sizing.js';
  import { createLeaderboardLoading3DWidget } from './leaderboard-loading-3d-widget/leaderboard-loading-3d.js';

  const slot = document.getElementById('leaderboard-loader');

  // Option A (Recommended): Auto-adapt across Phone Portrait & Desktop Full Screen
  applyLeaderboardLoading3DSize(slot, 'auto');

  // Option B: Force Phone Portrait (9:16) or Desktop Full Screen
  applyLeaderboardLoading3DSize(slot, 'phone-portrait');
  applyLeaderboardLoading3DSize(slot, 'desktop-full');

  // Option C: Use a scale number (e.g., 0.6 = smaller, 1.5 = bigger)
  applyLeaderboardLoading3DSize(slot, 0.75);

  // Then mount the 3D widget inside the sized slot:
  createLeaderboardLoading3DWidget(slot, { background: 'transparent', showStudioFloor: false });

Method 2 — Resize smaller/bigger or switch devices dynamically at runtime with
           "createLeaderboardLoading3DSizer(container, initialSize)":

  import { createLeaderboardLoading3DSizer } from './leaderboard-loading-3d-widget/leaderboard-loading-sizing.js';

  const sizer = createLeaderboardLoading3DSizer(slot, 'auto');

  sizer.setPreset('phone-portrait'); // Preview or lock 9:16 mobile portrait
  sizer.setPreset('desktop-full');   // Expand to Desktop Full Screen
  sizer.setPreset('auto');           // Auto-adapt on viewport resize
  sizer.makeSmaller(0.2);            // Shrinks by 20%
  sizer.makeBigger(0.2);             // Enlarges by 20%
  sizer.setScale(0.65);              // Exact scale multiplier (0.25 - 3.0)
  sizer.setDimensions(800, 500);     // Set explicit pixel dimensions
  console.log(sizer.getSize());      // Inspect { width, height, scale, preset, resolvedDevice }
  sizer.destroy();                   // Remove window resize listener on cleanup
