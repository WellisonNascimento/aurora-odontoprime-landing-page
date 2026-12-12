type IconProps = { className?: string };

export function ArrowIcon({ diagonal = false, className }: IconProps & { diagonal?: boolean }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 20 20" fill="none">
      {diagonal ? (
        <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.5" />
      ) : (
        <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
      )}
    </svg>
  );
}

export function ToothMark({ className = "tooth-mark" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        d="M14.3 8.4c3.9 0 6.2 2.1 9.7 2.1s5.8-2.1 9.7-2.1c5.4 0 8.2 4.3 7.5 10.2-.7 5.8-3.5 12.3-5.9 17.3-1.4 2.9-3 4.8-4.8 4.8-2.5 0-3-4.2-4.2-8.4-.6-2.1-1.2-3.8-2.3-3.8s-1.7 1.7-2.3 3.8c-1.2 4.2-1.7 8.4-4.2 8.4-1.8 0-3.4-1.9-4.8-4.8-2.4-5-5.2-11.5-5.9-17.3-.7-5.9 2.1-10.2 7.5-10.2Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M24 14v11" stroke="currentColor" strokeWidth="1.2" opacity=".7" />
    </svg>
  );
}

/** Dente em "3D" (SVG com gradientes), usado como peça central decorativa. */
export function Tooth3D({ className = "tooth-3d" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 200 230" aria-hidden="true">
      <defs>
        <linearGradient id="tooth-body" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef2f7" />
          <stop offset="1" stopColor="#c9d3df" />
        </linearGradient>
        <radialGradient id="tooth-shine" cx="0.32" cy="0.22" r="0.35">
          <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tooth-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#9fb0c4" stopOpacity="0.45" />
        </linearGradient>
        <filter id="tooth-drop" x="-30%" y="-20%" width="160%" height="150%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#1f3b66" floodOpacity="0.18" />
        </filter>
      </defs>
      <g filter="url(#tooth-drop)">
        <path
          d="M42 34C40 12 70 6 100 20c30-14 60-8 58 14 8 30 2 58-8 80-6 30-10 70-22 94-6 12-19 10-21-4-3-24-3-48-7-60-4 12-4 36-7 60-2 14-15 16-21 4-12-24-16-64-22-94-10-22-16-50-8-80Z"
          fill="url(#tooth-body)"
        />
        <path
          d="M42 34C40 12 70 6 100 20c30-14 60-8 58 14 8 30 2 58-8 80-6 30-10 70-22 94-6 12-19 10-21-4-3-24-3-48-7-60-4 12-4 36-7 60-2 14-15 16-21 4-12-24-16-64-22-94-10-22-16-50-8-80Z"
          fill="url(#tooth-shade)"
        />
        <ellipse cx="78" cy="56" rx="36" ry="30" fill="url(#tooth-shine)" />
        <path d="M100 22c-4 10-4 20 0 30" stroke="#d7dfe9" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function ShieldIcon({ className }: IconProps) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3.5 19 6v5.7c0 4.4-2.8 7.4-7 9.3-4.2-1.9-7-4.9-7-9.3V6l7-2.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="m9 12.1 2 2 4-4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="m5 12.5 4.2 4.2L19 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function SparkIcon({ className }: IconProps) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3v4m0 10v4M3 12h4m10 0h4M6.3 6.3l2.5 2.5m6.4 6.4 2.5 2.5m0-11.4-2.5 2.5m-6.4 6.4-2.5 2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TelegramIcon({ className }: IconProps) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M20.5 4.5 3.8 11c-.9.4-.9 1.6.1 1.9l4.2 1.3 1.6 5c.3.8 1.3 1 1.9.4l2.3-2.2 4.3 3.2c.7.5 1.7.1 1.9-.8l2.7-13c.2-1-.8-1.8-1.7-1.4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="m8.1 14.2 8.4-6.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
