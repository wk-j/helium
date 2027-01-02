import type { AvatarSet } from "./avatar.tsx";

/** Patterns, as pictures for people. */
export const patterns: AvatarSet = {
  dots: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#f6c453" />
      <path d="M0 4h40M5 12h40M0 20h40M5 28h40M0 36h40" stroke="#7a3e9d" strokeWidth="5" strokeLinecap="round" strokeDasharray=".01 10" />
    </svg>
  ),
  stripes: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#fde7ef" />
      <path d="M-10 20L20-10M-10 32L32-10M-10 44L44-10M-4 50L50-4M8 50L50 8M20 50L50 20" stroke="#d9588f" strokeWidth="4.5" />
    </svg>
  ),
  waves: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#1d6fa5" />
      <path d="M-2 4q5.5-6 11 0t11 0 11 0 11 0M-2 12q5.5-6 11 0t11 0 11 0 11 0M-2 20q5.5-6 11 0t11 0 11 0 11 0M-2 28q5.5-6 11 0t11 0 11 0 11 0M-2 36q5.5-6 11 0t11 0 11 0 11 0" fill="none" stroke="#bfe6ff" strokeWidth="2.8" />
    </svg>
  ),
  checks: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#f3efe6" />
      <path d="M0 4h40M8 12h40M0 20h40M8 28h40M0 36h40" stroke="#2f3b52" strokeWidth="8" strokeDasharray="8" />
    </svg>
  ),
  rings: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#ffd9c2" />
      <g fill="none" stroke="#c4532d" strokeWidth="3.4">
        <circle cx="13" cy="27" r="3" />
        <circle cx="13" cy="27" r="10" />
        <circle cx="13" cy="27" r="17" />
        <circle cx="13" cy="27" r="24" />
        <circle cx="13" cy="27" r="31" />
      </g>
    </svg>
  ),
  zigzag: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#d6f0ec" />
      <path d="M-4 9l8-7 8 7 8-7 8 7 8-7 8 7M-4 19l8-7 8 7 8-7 8 7 8-7 8 7M-4 29l8-7 8 7 8-7 8 7 8-7 8 7M-4 39l8-7 8 7 8-7 8 7 8-7 8 7" fill="none" stroke="#1f8a80" strokeWidth="3.4" />
    </svg>
  ),
  pinwheel: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#e6e0fb" />
      <path d="M0 0a20 20 0 0 1 20 20H0zM40 40a20 20 0 0 1-20-20h20z" fill="#6a4fd0" />
      <path d="M40 0a20 20 0 0 1-20 20V0zM0 40a20 20 0 0 1 20-20v20z" fill="#f29cb7" />
    </svg>
  ),
  confetti: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#30324a" />
      <g strokeWidth="3" strokeLinecap="round">
        <path d="M9 11l3 3M27 21l3-3M15 32l4 1" stroke="#ffcf5c" />
        <path d="M20 7l1 4M6 23l4-1M31 29l-2 3" stroke="#ff8fb1" />
        <path d="M30 10l3 2M17 20l-2 3M23 28l1-3" stroke="#7fd6f2" />
      </g>
    </svg>
  ),
};
