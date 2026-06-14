import React from "react";

interface LogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export function Logo({ size = 32, className, ...props }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        {/* Glow effect for players */}
        <filter id="glow-purple" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        {/* Subtle glow for the target center */}
        <filter id="glow-bright" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Outermost dark background circle */}
      <circle cx="256" cy="256" r="248" fill="#0A0616" />

      {/* Solid purple outer border ring */}
      <circle
        cx="256"
        cy="256"
        r="230"
        stroke="#7C3AED"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Dashed purple inner border ring */}
      <circle
        cx="256"
        cy="256"
        r="208"
        stroke="#6D28D9"
        strokeWidth="3.5"
        strokeDasharray="14 14"
        opacity="0.75"
      />

      {/* Players Group with Glow Filter */}
      <g filter="url(#glow-purple)" opacity="0.9">
        {/* Left Player */}
        <circle cx="148" cy="190" r="40" fill="#8B5CF6" />
        <ellipse cx="148" cy="272" rx="60" ry="38" fill="#8B5CF6" />

        {/* Right Player */}
        <circle cx="364" cy="190" r="40" fill="#8B5CF6" />
        <ellipse cx="364" cy="272" rx="60" ry="38" fill="#8B5CF6" />
      </g>

      {/* Center Target (Crosshair) */}
      <circle
        cx="256"
        cy="256"
        r="56"
        stroke="#A78BFA"
        strokeWidth="5"
        fill="none"
      />
      <line
        x1="188"
        y1="256"
        x2="324"
        y2="256"
        stroke="#A78BFA"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <line
        x1="256"
        y1="188"
        x2="256"
        y2="324"
        stroke="#A78BFA"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Small square in center target */}
      <rect
        x="242"
        y="242"
        width="28"
        height="28"
        rx="5"
        stroke="#C084FC"
        strokeWidth="4"
        fill="#0A0616"
      />

      {/* Small glowing dot in the very center */}
      <circle
        cx="256"
        cy="256"
        r="5.5"
        fill="#E9D5FF"
        filter="url(#glow-bright)"
      />
    </svg>
  );
}
