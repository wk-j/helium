"use client"; // so that a server component can give it to Helium
import { type CreatureSet, Eyes, ground, hi, lo, Mouth } from "./creature.tsx";

export const animals: CreatureSet = [
  {
    kind: "owl",
    draw: (mood) => (
      <>
        <ellipse cx="20" cy="24" rx="16" ry="16" fill={hi} />
        <path d="M4 12q8-4 16 3 8-7 16-3V4l-9 5H13L4 4z" fill={lo} />
        <circle cx="13" cy="20" r="7.4" fill="#fff" />
        <circle cx="27" cy="20" r="7.4" fill="#fff" />
        <Eyes at={[13.6, 26.4]} y={20} size={3.4} mood={mood} />
        <path d="M20 23.4l3 4.2q-3 3-6 0z" fill="#ffc56b" />
        <path d="M13 32.5q3.5 3 7 0 3.5 3 7 0" fill="none" stroke={lo} strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
  {
    kind: "octopus",
    draw: (mood) => (
      <>
        <path d="M7 40V20a13 13 0 0 1 26 0v20q-3.2-6-6.5 0-3.2-6-6.5 0-3.2-6-6.5 0-3.2-6-6.5 0z" fill={hi} />
        <circle cx="26.5" cy="11.5" r="2" fill="#fff" opacity=".5" />
        <Eyes at={[14.6, 25.4]} y={20.5} size={3.2} mood={mood} />
        <Mouth y={25.5} mood={mood} />
        <circle cx="10.8" cy="25" r="1.8" fill={ground} opacity=".5" />
        <circle cx="29.2" cy="25" r="1.8" fill={ground} opacity=".5" />
      </>
    ),
  },
  {
    kind: "whale",
    draw: (mood) => (
      <>
        <path d="M20 11V6M20 7q-5-4-7 0M20 7q5-4 7 0" fill="none" stroke="#dff0ff" strokeWidth="2" strokeLinecap="round" />
        <path d="M3 25a17 13.5 0 0 1 34 0v15H3z" fill={hi} />
        <path d="M5 30q15 8 30 0v12H5z" fill="#e9f5ff" />
        <path d="M12 35v5M17.3 36.3v4M22.7 36.3v4M28 35v5" stroke={hi} strokeWidth="1.5" />
        <Eyes at={[11.5, 28.5]} y={23} size={2.9} mood={mood} />
        <Mouth y={26} mood={mood} />
      </>
    ),
  },
  {
    kind: "cat",
    draw: (mood) => (
      <>
        <path d="M7 18V5l9 6zM33 18V5l-9 6z" fill={lo} />
        <path d="M9.5 14V9l4 3zM30.5 14V9l-4 3z" fill="#ffc2d6" />
        <ellipse cx="20" cy="24" rx="14.5" ry="13.5" fill={hi} />
        <path d="M20 11v5M15.6 11.8l1 4M24.4 11.8l-1 4" stroke={lo} strokeWidth="1.8" strokeLinecap="round" />
        <Eyes at={[13.8, 26.2]} y={22} size={3.1} mood={mood} />
        <path d="M18.3 26h3.4L20 27.9z" fill="#ff9dbb" />
        <Mouth y={29} mood={mood} />
        <path d="M4 25l5 .8M4 29.5l5-.8M36 25l-5 .8M36 29.5l-5-.8" stroke="#e8fffb" strokeWidth="1.2" strokeLinecap="round" />
      </>
    ),
  },
  {
    kind: "rabbit",
    draw: (mood) => (
      <>
        <path d="M10 5a3.8 3.8 0 0 1 7.6 0v14H10zM22.4 5a3.8 3.8 0 0 1 7.6 0v14h-7.6z" fill={hi} />
        <path d="M13.8 5.5v10M26.2 5.5v10" stroke={ground} strokeWidth="2.8" strokeLinecap="round" />
        <ellipse cx="20" cy="27" rx="13.5" ry="12" fill={hi} />
        <Eyes at={[14.5, 25.5]} y={25} size={2.9} mood={mood} />
        <ellipse cx="20" cy="28.6" rx="1.9" ry="1.3" fill="#7a1f53" />
        <Mouth y={30.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "elephant",
    draw: (mood) => (
      <>
        <circle cx="7" cy="20" r="9.5" fill={lo} />
        <circle cx="33" cy="20" r="9.5" fill={lo} />
        <circle cx="7.5" cy="20" r="6" fill="#d9a3b4" opacity=".7" />
        <circle cx="32.5" cy="20" r="6" fill="#d9a3b4" opacity=".7" />
        <path d="M8 19a12 11 0 0 1 24 0q0 8-7.5 10v5a4.5 4.5 0 0 1-9 0v-5Q8 27 8 19z" fill={hi} />
        <path d="M16.5 31h7M16.5 34.2h7" stroke={ground} strokeWidth="1.3" />
        <Eyes at={[14.5, 25.5]} y={19.5} size={2.8} mood={mood} />
      </>
    ),
  },
  {
    kind: "penguin",
    draw: (mood) => (
      <>
        <path d="M4 40V20a16 16 0 0 1 32 0v20z" fill={lo} />
        <path d="M20 15q-9-6.5-11 4-1 8 2 21h18q3-13 2-21-2-10.5-11-4z" fill="#f4f6ff" />
        <Eyes at={[14.8, 25.2]} y={20.5} size={2.9} mood={mood} />
        <path d="M16 25q4-2.8 8 0-1.5 4-4 4t-4-4z" fill="#ffb347" />
        <circle cx="11.8" cy="26" r="1.9" fill="#ffb3c4" opacity=".8" />
        <circle cx="28.2" cy="26" r="1.9" fill="#ffb3c4" opacity=".8" />
      </>
    ),
  },
  {
    kind: "bat",
    draw: (mood) => (
      <>
        <path d="M8 16L9 3l8 7zM32 16L31 3l-8 7z" fill={lo} />
        <ellipse cx="20" cy="23" rx="13.5" ry="13" fill={hi} />
        <Eyes at={[14.3, 25.7]} y={21.5} size={3.1} mood={mood} />
        <Mouth y={26.5} mood={mood} />
        <path d="M17.6 28.2l.9 2.4.9-2.2M22.4 28.2l-.9 2.4-.9-2.2" fill="#fff" />
      </>
    ),
  },
];
