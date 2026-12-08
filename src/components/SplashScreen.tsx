import { useCallback, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  const triggerExit = useCallback(() => {
    setExiting((prev) => {
      if (prev) return true;
      window.setTimeout(() => {
        onComplete();
      }, 500);
      return true;
    });
  }, [onComplete]);

  useEffect(() => {
    const autoTimer = window.setTimeout(() => {
      triggerExit();
    }, 2200);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        triggerExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(autoTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [triggerExit]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to KAJU COLLECTION"
      className={`fixed inset-0 z-[100] min-h-dvh flex flex-col items-center justify-center px-6 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] bg-gradient-to-b from-[#FFFFFF] via-[#fdf7fb] to-[#f8e7f4] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting
          ? 'opacity-0 scale-[1.03] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle architectural corner hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-4 sm:inset-8 border border-[#9f2089]/12 rounded-2xl"
      />

      {/* Skip control */}
      <button
        type="button"
        onClick={triggerExit}
        className="fixed top-6 right-6 sm:top-9 sm:right-10 z-10 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] text-xs font-semibold text-gray-600 hover:text-[#9f2089] bg-white/85 border border-gray-200 hover:border-[#f2c6ea] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
      >
        <span>Enter Store</span>
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      {/* Centerpiece Boutique Brand Animation */}
      <div className="relative flex flex-col items-center text-center max-w-md w-full">
        {/* Animated Geometric Boutique Crest */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center mb-6">
          <div
            aria-hidden="true"
            className="animate-kaju-ring absolute inset-0 rounded-full border border-[#9f2089]/25"
          />
          <div
            aria-hidden="true"
            className="animate-kaju-ring absolute inset-2 rounded-full border border-[#9f2089]/15"
          />

          <div className="animate-kaju-crest w-20 h-20 rounded-full bg-white border border-[#f2c6ea] shadow-sm flex items-center justify-center">
            <svg
              viewBox="0 0 80 80"
              className="w-12 h-12 sm:w-14 sm:h-14"
              aria-hidden="true"
            >
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="#9f2089"
                strokeWidth="1.75"
                className="animate-kaju-stroke"
              />
              <path
                d="M27 25v30M27 40l13-13M32 35l10 20M55 29c-4.5-3.2-11.5-1.6-13.5 5.2-2.2 7.5 1.8 18.8 13.5 17"
                fill="none"
                stroke="#9f2089"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-kaju-stroke"
              />
            </svg>
          </div>
        </div>

        {/* Display Brand Wordmark */}
        <h1 className="animate-kaju-rise-1 font-display text-4xl sm:text-5xl font-bold tracking-[0.06em] text-[#9f2089] leading-tight text-balance">
          KAJU COLLECTION
        </h1>

        {/* Hairline Divider */}
        <div
          aria-hidden="true"
          className="animate-kaju-rule w-28 h-px bg-[#9f2089]/35 my-3.5"
        />

        {/* Subtitle */}
        <p className="animate-kaju-rise-2 text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase text-gray-600">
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
