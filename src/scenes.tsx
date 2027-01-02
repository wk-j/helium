import type { AvatarSet } from "./avatar.tsx";

/** Places, as pictures for people. They have no faces, so that nobody is taken for a creature. */
export const scenes: AvatarSet = {
  sunrise: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#ffb59a" />
      <circle cx="20" cy="24" r="9" fill="#fff0b8" />
      <path d="M0 25h40v15H0z" fill="#33517e" />
      <path d="M14 29h12M16.5 33h7" stroke="#fff0b8" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  moon: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#232a5c" />
      <path d="M25 7a10 10 0 1 0 6 16 9 9 0 0 1-6-16z" fill="#ffe9b0" />
      <path d="M9 12h.01M13 22h.01M32 11h.01M7 27h.01" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M0 33q10-7 20-1t20-2v10H0z" fill="#11163a" />
    </svg>
  ),
  hills: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#cfe8f5" />
      <circle cx="28" cy="11" r="4" fill="#fff" />
      <path d="M0 24q10-12 22-2t18-3v21H0z" fill="#8fb7a4" />
      <path d="M0 33q12-11 22-5t18-4v16H0z" fill="#4f8577" />
    </svg>
  ),
  sail: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#f4d6cc" />
      <path d="M18.5 6v19H7.5z" fill="#9b5de5" />
      <path d="M21 10l10.5 15H21z" fill="#5a3a8a" />
      <path d="M7 27h27l-4 6H11z" fill="#3a2460" />
      <path d="M0 33q5-3 10 0t10 0 10 0 10 0v7H0z" fill="#7fa8d8" />
    </svg>
  ),
  forest: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#e3ead0" />
      <path d="M11 10l8 22H3zM30 12l8 20H22z" fill="#7ba08a" />
      <path d="M20 6l10 28H10z" fill="#2f5d50" />
      <path d="M0 32h40v8H0z" fill="#1f4239" />
    </svg>
  ),
  desert: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#fbe0b4" />
      <circle cx="12" cy="13" r="5" fill="#fffaf0" />
      <path d="M0 27q14-13 26-4 7 5 14 2v15H0z" fill="#dda066" />
      <path d="M0 35q9-8 17-4 12 6 23-3v12H0z" fill="#a8683c" />
    </svg>
  ),
  city: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#8a7bc8" />
      <path d="M4 20h8v20H4zM27 17h9v23h-9z" fill="#5a4b96" />
      <path d="M11 13h9v27h-9zM20 23h9v17h-9z" fill="#2c2356" />
      <path d="M14 17.5h.01M17 17.5h.01M14 22h.01M17 26.5h.01M14 31h.01M23 27.5h.01M26 32h.01M32 21.5h.01M32 27h.01" stroke="#ffe08a" strokeWidth="2" strokeLinecap="square" />
    </svg>
  ),
  peak: (
    <svg viewBox="0 0 40 40">
      <path d="M0 0h40v40H0z" fill="#a8d5e2" />
      <path d="M31 17l13 23H18z" fill="#7397ba" />
      <path d="M17 7l19 33H-2z" fill="#3f6187" />
      <path d="M17 7l6.5 11.3-3.5 2.2-3-3-3 3-3.5-2.2z" fill="#f7fbff" />
    </svg>
  ),
};
