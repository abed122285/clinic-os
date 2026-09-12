import type { CSSProperties } from "react";
import Image from "next/image";

export interface ClinicOSLogoProps {
  /**
   * - "horizontal": SVG mark + ClinicOS typography side-by-side (ideal for topbar, sidebar, navbar)
   * - "mark": SVG icon only (ideal for small spaces, favicon, collapsed states)
   * - "badge": Authoritative full visual badge image from the brand artwork
   * - "badge-sm": Compact badge
   */
  variant?: "horizontal" | "mark" | "badge" | "badge-sm";
  /** Invert text colors for dark backgrounds (e.g. Navy hero, dark login pane) */
  light?: boolean;
  /** Show the Arabic tagline underneath */
  withTagline?: boolean;
  className?: string;
  size?: number;
  style?: CSSProperties;
}

export function ClinicOSSymbol({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cloudGrad" x1="15" y1="50" x2="65" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0A3B66" />
          <stop offset="60%" stopColor="#028090" />
          <stop offset="100%" stopColor="#00A896" />
        </linearGradient>
        <linearGradient id="leafGrad" x1="60" y1="20" x2="85" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00A896" />
          <stop offset="100%" stopColor="#2EC4B6" />
        </linearGradient>
      </defs>

      {/* Cloud-like outer protective contour */}
      <path
        d="M26 62C20 62 16 57 16 50C16 42 22 37 29 37C31 27 39 20 50 20C61 20 69 27 71 36C75 36 80 40 80 45C80 46 79.8 47.5 79.4 49C77 47 73 45 68 45C61 45 55 49 53 55C51 55 49 55 48 55C37 55 30 62 26 62Z"
        fill="url(#cloudGrad)"
        opacity="0.15"
      />
      <path
        d="M24 64 C 15 64, 12 55, 12 48 C 12 39, 20 33, 29 34 C 32 23, 42 16, 53 16 C 65 16, 73 24, 75 34 C 80 34, 84 38, 84 44 C 84 50, 80 54, 75 55"
        stroke="url(#cloudGrad)"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Central Medical Cross */}
      <path
        d="M48 34V58M36 46H60"
        stroke="#00A896"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Holistic Person Head (circle) */}
      <circle cx="75" cy="28" r="5" fill="url(#leafGrad)" />

      {/* Dynamic Leaf / Care Wing */}
      <path
        d="M62 48 C 72 40, 84 46, 84 58 C 84 72, 66 76, 56 74 C 64 68, 68 58, 62 48 Z"
        fill="url(#leafGrad)"
      />
    </svg>
  );
}

export function ClinicOSLogo({
  variant = "horizontal",
  light = false,
  withTagline = false,
  className = "",
  size = 32,
  style,
}: ClinicOSLogoProps) {
  if (variant === "badge" || variant === "badge-sm") {
    const imgSize = variant === "badge" ? 140 : 80;
    return (
      <div className={`inline-flex flex-col items-center ${className}`} style={style}>
        <div className="relative overflow-hidden rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80">
          <Image
            src="/brand/logo.jpg"
            alt="ClinicOS — إدارة عيادتك بذكاء"
            width={imgSize}
            height={imgSize}
            priority
            className="rounded-xl object-contain"
          />
        </div>
        {withTagline ? (
          <div className="mt-2 text-center">
            <span className="block text-xs font-semibold text-teal">
              إدارة عيادتك بذكاء
            </span>
            <span className="block text-[10px] text-muted">
              Smarter Care. Healthier Tomorrow.
            </span>
          </div>
        ) : null}
      </div>
    );
  }

  if (variant === "mark") {
    return <ClinicOSSymbol size={size} className={className} />;
  }

  // variant === "horizontal"
  return (
    <div
      className={`inline-flex items-center gap-2.5 font-bold tracking-tight ${className}`}
      style={style}
    >
      <ClinicOSSymbol size={size} />
      <div className="flex flex-col">
        <span className="flex items-baseline text-lg font-bold leading-none tracking-tight">
          <span className={light ? "text-white" : "text-[#0A3B66]"}>Clinic</span>
          <span className="text-[#00A896]">OS</span>
          <span className={`text-[10px] font-normal leading-none ${light ? "text-white/60" : "text-[#0A3B66]/60"}`}>
            ™
          </span>
        </span>
        {withTagline ? (
          <span className="mt-0.5 text-[10px] font-medium leading-none text-[#00A896]">
            إدارة عيادتك بذكاء
          </span>
        ) : null}
      </div>
    </div>
  );
}
