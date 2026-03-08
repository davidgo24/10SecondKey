"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";

const SPLASH_SEEN_KEY = "10secondkey-splash-seen";

export function HomeLoad({ children }: { children: React.ReactNode }) {
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState<"splash" | "reveal" | "ready">("splash");
  const audioPlayed = useRef(false);

  // Skip splash if user has already seen it this session
  useLayoutEffect(() => {
    if (typeof window !== "undefined" && sessionStorage.getItem(SPLASH_SEEN_KEY)) {
      setPhase("ready");
    }
  }, []);

  const handleStart = () => {
    if (started) return;
    setStarted(true);
    // Play sound in response to user gesture (required by browser autoplay policy)
    if (!audioPlayed.current) {
      const audio = new Audio("/sounds/porsche-start.mp3");
      audio.volume = 0.5;
      audio.play().catch(() => {});
      audioPlayed.current = true;
    }
  };

  useEffect(() => {
    if (!started) return;
    const splashDuration = 900;
    const crossfadeDuration = 600;

    const splashTimer = setTimeout(() => {
      setPhase("reveal");
    }, splashDuration);

    const revealTimer = setTimeout(() => {
      setPhase("ready");
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    }, splashDuration + crossfadeDuration);

    return () => {
      clearTimeout(splashTimer);
      clearTimeout(revealTimer);
    };
  }, [started]);

  return (
    <div className="relative min-h-screen">
      {/* Content - fades in during reveal, stays visible after */}
      <div
        className={`transition-opacity duration-700 ease-out ${
          phase === "splash" ? "opacity-0" : "opacity-100"
        }`}
      >
        {children}
      </div>

      {/* Splash overlay - dashboard boot + racing inspo */}
      {phase !== "ready" && (
        <div
          role="button"
          tabIndex={0}
          onClick={handleStart}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleStart()}
          className={`fixed inset-0 flex flex-col items-center justify-center bg-[#0a0a0a] z-50 transition-opacity duration-700 ease-out cursor-pointer ${
            phase === "reveal" ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          {/* Dashboard "idle" lights - blink on in sequence */}
          <div className="absolute top-12 left-1/2 -translate-x-1/2 flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-[#E31E24] opacity-0"
                style={{
                  animationName: started ? "porsche-dash-light" : "none",
                  animationDuration: "0.4s",
                  animationTimingFunction: "ease-out",
                  animationDelay: started ? `${i * 0.08}s` : "0s",
                  animationFillMode: "forwards",
                  opacity: started ? undefined : 0.6,
                }}
              />
            ))}
          </div>

          <div className="text-center relative pt-12">
            {/* Tach-style arc sweep - wide, above text, no overlap */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-[22rem] sm:w-[28rem] h-16">
              <svg
                viewBox="0 0 320 50"
                className="w-full h-full text-[#262626]"
                preserveAspectRatio="xMidYMin meet"
              >
                {/* Track (full arc, always visible) */}
                <path
                  d="M 10 42 A 150 150 0 0 1 310 42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                {/* Sweep (solid red line that draws in) */}
                <path
                  d="M 10 42 A 150 150 0 0 1 310 42"
                  fill="none"
                  stroke="#E31E24"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="500"
                  strokeDashoffset="500"
                  style={started ? {
                    animationName: "porsche-gauge-sweep",
                    animationDuration: "0.9s",
                    animationTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
                    animationFillMode: "forwards",
                  } : undefined}
                />
              </svg>
            </div>

            <h1
              className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl mt-2"
              style={{
                animationName: started ? "porsche-fade-up" : "none",
                animationDuration: "0.5s",
                animationTimingFunction: "ease-out",
                animationDelay: "0.1s",
                animationFillMode: "forwards",
                opacity: started ? undefined : 1,
              }}
            >
              10SecondKey
            </h1>

            {/* Rev bar - fills like RPM */}
            <div className="mt-3 h-0.5 w-32 mx-auto bg-[#1a1a1a] overflow-hidden rounded-full">
              <div
                className="h-full bg-[#E31E24] origin-left rounded-full"
                style={started ? {
                  animationName: "porsche-line-fill",
                  animationDuration: "0.8s",
                  animationTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
                  animationFillMode: "forwards",
                } : {
                  transform: "scaleX(0)",
                }}
              />
            </div>

            {!started && (
              <p className="mt-4 text-sm text-[#a3a3a3] font-medium">
                Tap to start
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
