import React from "react";

export function KameehWordmark({ className = "h-7" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* KAMEEH Dual-Channel Studio Mark (Side A Cobalt + Side B Nocturnal Cyan) */}
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-full w-auto shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="9"
          fill="#0C1424"
          stroke="url(#kmh_border)"
          strokeWidth="1.5"
        />
        {/* Channel A bar (Cobalt) */}
        <rect x="8.5" y="7" width="4.2" height="18" rx="2.1" fill="#2563EB" />
        {/* Channel B diagonal/frequency bar (Nocturnal Cyan) */}
        <path
          d="M15.5 15.2L21.6 7.5C22.4 6.5 24 7.1 24 8.4V10.1L18.4 16.8L24 22.4V24.1C24 25.4 22.4 26 21.5 25L15.5 18.2V15.2Z"
          fill="url(#kmh_cyan)"
        />
        <defs>
          <linearGradient
            id="kmh_cyan"
            x1="15.5"
            y1="7"
            x2="24"
            y2="25.5"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#38BDF8" />
            <stop offset="1" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient
            id="kmh_border"
            x1="0"
            y1="0"
            x2="32"
            y2="32"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#38BDF8" stopOpacity="0.65" />
            <stop offset="1" stopColor="#1E293B" stopOpacity="0.5" />
          </linearGradient>
        </defs>
      </svg>

      {/* Clean Architectural Wordmark */}
      <span className="font-display-upper text-lg sm:text-xl font-bold tracking-[0.14em] text-white leading-none">
        KAMEEH
      </span>
      <span
        className="h-1.5 w-1.5 rounded-full bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]"
        aria-hidden="true"
      />
    </span>
  );
}
