import React, { useEffect, useRef, useState } from "react";
import { TriviaRumbleElite3DWidget } from "../trivia-rumble-elite-3d-widget/TriviaRumbleElite3DWidget";
import { applyTriviaRumbleElite3DSize } from "../trivia-rumble-elite-3d-widget/trivia-rumble-elite-sizing.js";

export const Header: React.FC = () => {
  const logoSlotRef = useRef<HTMLDivElement | null>(null);
  const [logoWebglLost, setLogoWebglLost] = useState(false);

  useEffect(() => {
    const syncLogoSize = () => {
      const el = logoSlotRef.current;
      if (!el) return;
      const vw = typeof window !== "undefined" ? window.innerWidth : 1024;
      const width = vw < 480 ? 196 : vw < 768 ? 224 : 252;
      const height = vw < 480 ? 58 : vw < 768 ? 68 : 74;
      applyTriviaRumbleElite3DSize(el, { width, height });
    };
    syncLogoSize();
    window.addEventListener("resize", syncLogoSize);
    return () => window.removeEventListener("resize", syncLogoSize);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-[#09041a]/85 backdrop-blur-md border-b border-[#3b2568]/60 px-3 sm:px-6 py-1.5 transition-all">
      <div className="max-w-[1400px] mx-auto flex items-center justify-center">
        {/* Top-Middle Fixed 3D TRIVIA RUMBLE ELITE Emblem */}
        <div className="flex items-center justify-center shrink-0">
          {!logoWebglLost ? (
            <div
              ref={logoSlotRef}
              className="rounded-xl overflow-hidden select-none pointer-events-none"
              style={{ width: "252px", height: "74px" }}
            >
              <TriviaRumbleElite3DWidget
                motionMode="blaze"
                speed={1.0}
                intensity={1.0}
                background="transparent"
                showStudioFloor={false}
                enableOrbit={false}
                enableSoundFeedback={false}
                onContextLost={(lost) => setLogoWebglLost(lost)}
              />
            </div>
          ) : (
            <h1 className="text-base sm:text-lg md:text-xl font-black tracking-tight text-white whitespace-nowrap text-center">
              TRIVIA RUMBLE <span className="text-[#00f5ff] font-extrabold">ELITE</span>
            </h1>
          )}
        </div>
      </div>
    </header>
  );
};
