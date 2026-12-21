import React from "react";

export function KameehWordmark({ className = "h-6" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <svg
        viewBox="0 0 218 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="KAMEEH"
        className="h-full w-auto"
      >
        {/* K */}
        <path
          d="M2 4H9.5V14.2L20.5 4H30L17.2 15.6L30.8 28H21L9.5 17.2V28H2V4Z"
          fill="#FFFFFF"
        />
        {/* Stylized Geometric A with Crimson #C2021F Left Diagonal Slash */}
        <path d="M46.5 4L33 28H41.4L51 10.6L46.5 4Z" fill="#C2021F" />
        <path
          d="M46.5 4H53.5L67 28H58.6L53.8 19.2H45.2L48.4 13.6H50.9L46.5 4Z"
          fill="#FFFFFF"
        />
        {/* M */}
        <path
          d="M72 4H81.2L89.5 17.4L97.8 4H107V28H99.6V14.4L91.4 27.4H87.6L79.4 14.4V28H72V4Z"
          fill="#FFFFFF"
        />
        {/* E */}
        <path
          d="M114 4H139V10H121.5V13.2H136.5V18.8H121.5V22H139.5V28H114V4Z"
          fill="#FFFFFF"
        />
        {/* E */}
        <path
          d="M145 4H170V10H152.5V13.2H167.5V18.8H152.5V22H170.5V28H145V4Z"
          fill="#FFFFFF"
        />
        {/* H */}
        <path
          d="M176 4H183.5V13H196.5V4H204V28H196.5V19H183.5V28H176V4Z"
          fill="#FFFFFF"
        />
      </svg>
    </span>
  );
}
