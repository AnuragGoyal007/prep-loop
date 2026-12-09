import { useId } from 'react';

/**
 * Prep Loop vector logo mark: combines a geometric "P" with a continuous
 * spaced-repetition loop arc and warm amber recall core.
 */
export default function BrandMark({ className = 'brand-mark' }) {
  const gradientId = useId();

  return (
    <span className={className} aria-hidden="true">
      <svg
        className="brand-mark-svg"
        viewBox="0 0 32 32"
        width="29"
        height="29"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={gradientId} x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#357A67" />
            <stop offset="100%" stopColor="#1A4439" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="30" height="30" rx="8.5" fill={`url(#${gradientId})`} />
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="8"
          stroke="#68C49A"
          strokeOpacity="0.32"
          strokeWidth="1"
        />
        <path
          d="M9.9 24.4V10.3C9.9 8.9 10.8 8.0 12.2 8.0H16.5A5.4 5.4 0 1 1 14.3 18.4"
          stroke="#F6FAF7"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.7 17.1L13.7 18.6L15.8 20.0"
          stroke="#F6FAF7"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16.4" cy="13.1" r="1.95" fill="#E7B653" />
      </svg>
    </span>
  );
}
