import { useState } from 'react';
import { isSafeImageUrl } from '../utils/format';

interface ResilientImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  eager?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  eager = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = isSafeImageUrl(src) && !failed ? src!.trim() : null;

  if (!validSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3F1ED] via-[#EAE6DF] to-[#DFD9CE] text-[#6B6560] p-4 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="w-8 h-8 mb-2 opacity-60 text-[#881337]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3a2 2 0 0 0-2 2c0 .74.4 1.39 1 1.73V8l-7 4.5a1 1 0 0 0 .53 1.85H19.47a1 1 0 0 0 .53-1.85L13 8V6.73A2 2 0 0 0 12 3Z" />
          <path d="M6 14.35 4.5 21h15L18 14.35" />
        </svg>
        <span className="text-xs font-medium tracking-wide line-clamp-2 max-w-[18ch]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : 'auto'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
