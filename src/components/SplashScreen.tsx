import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let finishTimer = 0;
    const autoTimer = window.setTimeout(() => {
      setExiting(true);
      finishTimer = window.setTimeout(() => {
        onComplete();
      }, 520);
    }, 2350);

    return () => {
      window.clearTimeout(autoTimer);
      window.clearTimeout(finishTimer);
    };
  }, [onComplete]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to KAJU COLLECTION"
      className={`kaju-3d-stage fixed inset-0 z-[100] min-h-dvh flex flex-col items-center justify-center px-6 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] bg-gradient-to-b from-[#FFFFFF] via-[#fdf7fb] to-[#f8e7f4] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting
          ? 'opacity-0 scale-110 pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle architectural corner hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-4 sm:inset-8 border border-[#9f2089]/12 rounded-2xl"
      />

      {/* Centerpiece 3D Boutique Brand Animation */}
      <div className="kaju-3d-preserve relative flex flex-col items-center text-center max-w-md w-full">
        {/* 3D Orbital Rings + Rotating Medallion Crest */}
        <div className="kaju-3d-preserve relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center mb-6">
          {/* 3D Orbital Ring 1 */}
          <div
            aria-hidden="true"
            className="animate-kaju-orbit-1 absolute inset-0 rounded-full border-2 border-[#9f2089]/30 shadow-[0_0_24px_rgba(159,32,137,0.12)]"
          />

          {/* 3D Orbital Ring 2 */}
          <div
            aria-hidden="true"
            className="animate-kaju-orbit-2 absolute inset-1.5 rounded-full border border-[#c56bb5]/40"
          />

          {/* 3D Ground Depth Shadow */}
          <div
            aria-hidden="true"
            className="animate-kaju-shadow-3d absolute -bottom-3 w-20 h-6 rounded-full bg-[#9f2089]/30 blur-md"
          />

          {/* 3D Sculpted Boutique Crest Medallion */}
          <div className="animate-kaju-crest-3d kaju-3d-preserve relative w-22 h-22 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-white via-[#fdf5fb] to-[#f5d8ef] border-2 border-[#e9b3de] shadow-[0_18px_36px_-10px_rgba(159,32,137,0.35)] flex items-center justify-center">
            {/* Back Depth Rim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full border-2 border-[#9f2089]/25 [transform:translateZ(-10px)]"
            />
            {/* Raised Specular Highlight Ring */}
            <div
              aria-hidden="true"
              className="absolute inset-1.5 rounded-full border border-white/80 [transform:translateZ(6px)]"
            />
            <svg
              viewBox="0 0 80 80"
              className="w-13 h-13 sm:w-14 sm:h-14 [transform:translateZ(16px)] drop-shadow-xs"
              aria-hidden="true"
            >
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="#9f2089"
                strokeWidth="1.8"
                className="animate-kaju-stroke"
              />
              <path
                d="M27 25v30M27 40l13-13M32 35l10 20M55 29c-4.5-3.2-11.5-1.6-13.5 5.2-2.2 7.5 1.8 18.8 13.5 17"
                fill="none"
                stroke="#9f2089"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-kaju-stroke"
              />
            </svg>
          </div>
        </div>

        {/* 3D Perspective Brand Wordmark */}
        <h1 className="animate-kaju-rise-3d-1 font-display text-4xl sm:text-5xl font-bold tracking-[0.06em] text-[#9f2089] leading-tight text-balance">
          KAJU COLLECTION
        </h1>

        {/* Hairline Divider */}
        <div
          aria-hidden="true"
          className="animate-kaju-rule w-28 h-px bg-[#9f2089]/35 my-3.5"
        />

        {/* 3D Subtitle */}
        <p className="animate-kaju-rise-3d-2 text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase text-gray-600">
          Women&apos;s Boutique Dresses
        </p>

        {/* Smooth GPU Progress Ribbon */}
        <div
          aria-hidden="true"
          className="mt-7 w-44 h-0.5 bg-[#9f2089]/15 rounded-full overflow-hidden"
        >
          <div className="animate-kaju-progress h-full w-full bg-[#9f2089] rounded-full" />
        </div>
      </div>
    </div>
  );
}
