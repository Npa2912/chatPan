import { memo } from "react";

export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="gold"
    >
      <g transform="rotate(-28 20 21)">
        <circle cx="20" cy="21" r="12" fill="currentColor" />
        <path d="M6 20 Q19 27 34 20" stroke="var(--side)" strokeWidth="4" />
        <path
          d="M9 17 Q-10 23 20 24 Q50 23 31 17"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M31 0 Q31.8 5.5 37 6 Q31.8 6.5 31 12 Q30.2 6.5 25 6 Q30.2 5.5 31 0"
        fill="currentColor"
      />
    </svg>
  );
}

// Static SVG keeps the illustration sharp at small sizes and in both themes.
export const Orbit = memo(function Orbit() {
  return (
    <svg viewBox="0 0 460 164" className="orbit" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="halo">
          <stop stopColor="#ffa429" stopOpacity=".28" />
          <stop offset="1" stopColor="#ff9225" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="planet" cx=".24" cy=".12" r=".89">
          <stop stopColor="#fff9d1" />
          <stop offset=".23" stopColor="#ffe58f" />
          <stop offset=".46" stopColor="#ffbf53" />
          <stop offset=".68" stopColor="#ce7226" />
          <stop offset=".88" stopColor="#5c301d" />
          <stop offset="1" stopColor="#291d19" />
        </radialGradient>
        <linearGradient id="rings" x1="0" x2="1">
          <stop stopColor="#df8734" />
          <stop offset=".27" stopColor="#ffdf80" />
          <stop offset=".56" stopColor="#fff7c8" />
          <stop offset="1" stopColor="#e8973e" />
        </linearGradient>
        <clipPath id="planet-clip">
          <circle r="49" />
        </clipPath>
        <filter id="glow" x="-70%" width="240%" y="-100%" height="300%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <path id="front" d="M-99 0 A99 14 0 0 0 99 0" />
        <path id="star" d="M0 -9 Q.9 -1 8 0 Q1 1 0 9 Q-1 1 -8 0 Q-1 -1 0 -9" />
      </defs>
      <ellipse cx="230" cy="80" rx="165" ry="81" fill="url(#halo)" />
      <g fill="currentColor">
        {Array.from({ length: 68 }, (_, i) => (
          <circle
            key={i}
            cx={30 + ((i * 1291) % 400)}
            cy={16 + ((i * 217) % 131)}
            r={i % 7 ? 0.75 : 1.35}
            opacity={0.18 + (i % 5) * 0.11}
          />
        ))}
        <use href="#star" transform="translate(133 53) scale(.75)" />
        <use href="#star" transform="translate(315 103) scale(.58)" />
        <use href="#star" transform="translate(291 28) scale(.9)" />
        <use href="#star" transform="translate(89 94) scale(.34)" />
        <use href="#star" transform="translate(365 56) scale(.4)" />
      </g>
      <g transform="translate(230 82) rotate(-18)">
        <ellipse
          rx="134"
          ry="25"
          stroke="currentColor"
          opacity=".28"
          strokeWidth=".65"
        />
        <ellipse
          rx="109"
          ry="18"
          stroke="currentColor"
          opacity=".6"
          strokeWidth=".7"
        />
        <ellipse rx="99" ry="14" stroke="url(#rings)" strokeWidth="3" />
        <ellipse
          rx="83"
          ry="12"
          stroke="currentColor"
          strokeWidth=".8"
          opacity=".6"
        />
        <circle
          r="50"
          stroke="#ffba53"
          strokeWidth="3"
          opacity=".48"
          filter="url(#glow)"
        />
        <circle
          r="49"
          fill="url(#planet)"
          stroke="url(#rings)"
          strokeWidth=".9"
        />
        <g clipPath="url(#planet-clip)" stroke="#fff5b7">
          {Array.from({ length: 46 }, (_, i) => (
            <path
              key={i}
              d={"M-60 " + (i * 2.3 - 62) + " q58 " + (i * 0.4 + 8) + " 120 -3"}
              strokeWidth={i % 5 ? 0.85 : 3}
              opacity={i % 3 ? 0.13 : 0.26}
            />
          ))}
          <use
            href="#front"
            stroke="#4c1a08"
            transform="translate(0 6)"
            strokeWidth="7"
            opacity=".4"
            filter="url(#glow)"
          />
        </g>
        <use
          href="#front"
          stroke="#ffad30"
          strokeWidth="8"
          opacity=".6"
          filter="url(#glow)"
        />
        <use href="#front" stroke="url(#rings)" strokeWidth="3.2" />
        <path
          d="M-109 0 A109 18 0 0 0 109 0"
          stroke="url(#rings)"
          strokeWidth=".8"
        />
        <path
          d="M-83 0 A83 12 0 0 0 83 0"
          stroke="url(#rings)"
          strokeWidth="1.2"
        />
        <circle cx="-122" cy="10" r="3.2" fill="#ffe091" />
        <circle cx="109" cy="-14.5" r="2.2" fill="#ffbd59" />
        <use href="#star" transform="translate(-44 13)" fill="#fffde0" />
      </g>
    </svg>
  );
});
