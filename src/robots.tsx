"use client"; // so that a server component can give it to Helium
import { type CreatureSet, Eyes, hi, lo, Mouth } from "./creature.tsx";

export const robots: CreatureSet = [
  {
    kind: "android",
    draw: (mood) => (
      <>
        <path d="M14 12l-3-6M26 12l3-6" stroke={lo} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="11" cy="6" r="2.2" fill="#ffc56b" />
        <circle cx="29" cy="6" r="2.2" fill="#ffc56b" />
        <path d="M5.5 25a14.5 15 0 0 1 29 0v3h-29z" fill={hi} />
        <path d="M5.5 30.5h29V40h-29z" fill={lo} />
        <Eyes at={[14, 26]} y={19.5} size={3.1} mood={mood} />
        <Mouth y={23} mood={mood} />
      </>
    ),
  },
  {
    kind: "television",
    draw: (mood) => (
      <>
        <path d="M20 11l-6.5-7M20 11l6.5-7M12.5 33v5.5M27.5 33v5.5" stroke={lo} strokeWidth="2.4" strokeLinecap="round" />
        <rect x="4.5" y="10" width="31" height="24" rx="5.5" fill={lo} />
        <rect x="7.5" y="13" width="25" height="18" rx="3.5" fill={hi} />
        <path d="M10.5 27.5v-3M10.5 21.5v-.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".6" />
        <Eyes at={[15, 26]} y={21} size={3} mood={mood} />
        <Mouth x={20.5} y={25} mood={mood} />
      </>
    ),
  },
  {
    kind: "drone",
    draw: (mood) => (
      <>
        <path d="M8.5 11v9M31.5 11v9" stroke={lo} strokeWidth="2.8" />
        <path d="M3 10.5h11M26 10.5h11" stroke="#dff0ff" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="20" cy="34" r="4" fill={lo} />
        <circle cx="20" cy="35" r="1.6" fill="#dff0ff" />
        <ellipse cx="20" cy="23.5" rx="16" ry="9.5" fill={hi} />
        <Eyes at={[13.5, 26.5]} y={22} size={3.1} mood={mood} />
        <Mouth y={25.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "rover",
    draw: (mood) => (
      <>
        <path d="M20 20v10" stroke={lo} strokeWidth="5" />
        <path d="M6.5 40v-8a4.5 4.5 0 0 1 4.5-4.5h18a4.5 4.5 0 0 1 4.5 4.5v8z" fill={hi} />
        <rect x="3.5" y="7.5" width="16" height="15.5" rx="6" fill={lo} />
        <rect x="20.5" y="7.5" width="16" height="15.5" rx="6" fill={lo} />
        <circle cx="12" cy="15.3" r="5.8" fill="#fff" />
        <circle cx="28" cy="15.3" r="5.8" fill="#fff" />
        <Eyes at={[12.4, 27.6]} y={15.3} size={3.1} mood={mood} />
        <Mouth y={31.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "toaster",
    draw: (mood) => (
      <>
        <path d="M11.5 16V8a4.5 4.5 0 0 1 4.5-4.5h8A4.5 4.5 0 0 1 28.5 8v8z" fill="#c98a4b" />
        <path d="M14 16V8.5A2.5 2.5 0 0 1 16.5 6h7A2.5 2.5 0 0 1 26 8.5V16z" fill="#ffe2b0" />
        <path d="M5 20.5a7 7 0 0 1 7-7h16a7 7 0 0 1 7 7V34H5z" fill={hi} />
        <path d="M5 33.5h30V40H5z" fill={lo} />
        <Eyes at={[13.5, 26.5]} y={23} size={3.1} mood={mood} />
        <Mouth y={27} mood={mood} />
      </>
    ),
  },
  {
    kind: "tinman",
    draw: (mood) => (
      <>
        <path d="M18.3 2h3.4v4.5l6.3 6H12l6.3-6z" fill={lo} />
        <rect x="3.5" y="20" width="33" height="7.5" rx="2" fill={lo} />
        <path d="M13 34h14v6H13z" fill={lo} />
        <rect x="7" y="12" width="26" height="23.5" rx="3" fill={hi} />
        <path d="M7 15.3h26M7 32.3h26" stroke={lo} strokeWidth="1.3" strokeDasharray=".1 3.7" strokeLinecap="round" />
        <Eyes at={[14, 26]} y={22.5} size={3} mood={mood} />
        <Mouth y={26.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "knight",
    draw: (mood) => (
      <>
        <path d="M17 12V5a3 3 0 0 1 6 0v7z" fill="#ffc56b" />
        <path d="M5.5 23a14.5 14.5 0 0 1 29 0v8.5a7 7 0 0 1-7 7h-15a7 7 0 0 1-7-7z" fill={hi} />
        <rect x="8" y="15" width="24" height="12.5" rx="6.2" fill="#f4f6ff" />
        <path d="M14.5 31v4M18.2 31v4.8M21.8 31v4.8M25.5 31v4" stroke={lo} strokeWidth="1.8" strokeLinecap="round" />
        <Eyes at={[14.3, 25.7]} y={21.3} size={3} mood={mood} />
      </>
    ),
  },
  {
    kind: "radio",
    draw: (mood) => (
      <>
        <path d="M11 14v-4a3.5 3.5 0 0 1 3.5-3.5h11A3.5 3.5 0 0 1 29 10v4" fill="none" stroke={lo} strokeWidth="2.6" />
        <rect x="3.5" y="12" width="33" height="22.5" rx="5.5" fill={hi} />
        <circle cx="12.3" cy="21.5" r="6.6" fill={lo} />
        <circle cx="27.7" cy="21.5" r="6.6" fill={lo} />
        <circle cx="12.3" cy="21.5" r="5" fill="#fff" />
        <circle cx="27.7" cy="21.5" r="5" fill="#fff" />
        <Eyes at={[12.5, 27.5]} y={21.5} size={2.8} mood={mood} />
        <Mouth y={28.5} mood={mood} />
      </>
    ),
  },
];
