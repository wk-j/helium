"use client"; // so that a server component can give it to Helium
import { type CreatureSet, Eyes, ground, hi, lo, Mouth } from "./creature.tsx";

export const plants: CreatureSet = [
  {
    kind: "daisy",
    draw: (mood) => (
      <>
        <path d="M20 8h.01M29.2 11.8h.01M33 21h.01M29.2 30.2h.01M20 34h.01M10.8 30.2h.01M7 21h.01M10.8 11.8h.01" stroke={hi} strokeWidth="10.5" strokeLinecap="round" />
        <circle cx="20" cy="21" r="11" fill="#ffe2a0" />
        <Eyes at={[15.3, 24.7]} y={20} size={2.8} mood={mood} />
        <Mouth y={24.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "tulip",
    draw: (mood) => (
      <>
        <path d="M20 40Q8 39 5 27q12 1 15 13zM20 40q12-1 15-13-12 1-15 13z" fill={lo} />
        <path d="M8 7q5 1 7 6 1.5-6 5-9.5 3.5 3.5 5 9.5 2-5 7-6 2.5 11 0 17.5Q29 33 20 33T8 24.5Q5.5 18 8 7z" fill={hi} />
        <Eyes at={[14.5, 25.5]} y={20} size={3.1} mood={mood} />
        <Mouth y={25} mood={mood} />
      </>
    ),
  },
  {
    kind: "pine",
    draw: (mood) => (
      <>
        <path d="M17 33h6v7h-6z" fill={lo} />
        <path d="M20 2.5l8.5 9.5H25l8.5 10H30l7 12.5H3L10 22H6.5L15 12h-3.5z" fill={hi} stroke={hi} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M20 2l5 6q-2.5 2-5 0-2.5 2-5 0z" fill="#fff" />
        <Eyes at={[14.8, 25.2]} y={23.5} size={2.9} mood={mood} />
        <Mouth y={28} mood={mood} />
      </>
    ),
  },
  {
    kind: "cactus",
    draw: (mood) => (
      <>
        <path d="M14 29H9.5A3.5 3.5 0 0 1 6 25.5V21M26 26h4.5a3.5 3.5 0 0 0 3.5-3.5V18" fill="none" stroke={hi} strokeWidth="5.2" strokeLinecap="round" />
        <path d="M10.5 40V17a9.5 9.5 0 0 1 19 0v23z" fill={hi} />
        <path d="M20 9.5l-5.5-3.5 3.5-1 2-3 2 3 3.5 1z" fill="#ff9ccb" stroke="#ff9ccb" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M15 31.5V39M20 32.5V39M25 31.5V39" stroke={lo} strokeWidth="1.5" strokeLinecap="round" />
        <Eyes at={[15.5, 24.5]} y={19.5} size={2.9} mood={mood} />
        <Mouth y={24} mood={mood} />
      </>
    ),
  },
  {
    kind: "mushroom",
    draw: (mood) => (
      <>
        <path d="M11 20h18l1.5 17q-10.5 5-21 0z" fill="#fff1e2" />
        <path d="M3 21Q4 4.5 20 4.5T37 21q-17 4.5-34 0z" fill={hi} />
        <circle cx="12.5" cy="13.5" r="2.7" fill="#fff" />
        <circle cx="22.5" cy="9.5" r="2.2" fill="#fff" />
        <circle cx="29.5" cy="16" r="2.6" fill="#fff" />
        <circle cx="20" cy="17.5" r="1.7" fill="#fff" />
        <Eyes at={[15.6, 24.4]} y={28} size={2.6} mood={mood} />
        <Mouth y={31.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "acorn",
    draw: (mood) => (
      <>
        <path d="M20 9q-.5-4 3-6" fill="none" stroke={lo} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M7 16h26q.5 13.5-13 22.5Q6.5 29.5 7 16z" fill={hi} />
        <path d="M4.5 16Q6 7 20 7t15.5 9q0 2.2-2.5 2.2H7q-2.5 0-2.5-2.2z" fill={lo} />
        <path d="M10.5 12l4 4.5M17 9.5l5 7M24.5 9.5l4.5 7M29.5 12l-4 4.5M23 9.5l-5 7M15.5 9.5l-4.5 7" stroke={hi} strokeWidth="1.1" opacity=".55" />
        <Eyes at={[14.3, 25.7]} y={25.8} size={3} mood={mood} />
        <Mouth y={29.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "sprout",
    draw: (mood) => (
      <>
        <path d="M20 17v-5" stroke="#e9f5ff" strokeWidth="2.4" />
        <path d="M20 12.5Q9.5 14 7.5 4.5 19 3 20 12.5zM20 12.5q10.5 1.5 12.5-8Q21 3 20 12.5z" fill="#e9f5ff" />
        <path d="M6.5 18h27l-3 22h-21z" fill={hi} />
        <rect x="4" y="15" width="32" height="4.6" rx="2" fill={lo} />
        <Eyes at={[14.5, 25.5]} y={27.5} size={2.9} mood={mood} />
        <Mouth y={31.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "turnip",
    draw: (mood) => (
      <>
        <path d="M20 13Q11 11 11.5 3 20 4 20 13zM20 13q9-2 8.5-10Q20 4 20 13z" fill={lo} />
        <path d="M20 11.5c9.5 0 15.5 4.5 15.5 12 0 7.5-9 10-12.5 13.5L20 40l-3-3c-3.5-3.5-12.5-6-12.5-13.5 0-7.5 6-12 15.5-12z" fill="#fbeff6" />
        <path d="M20 11.5c9.5 0 15.5 4.5 15.5 12v1.5q-4 2.5-7.7 0-3.9 2.5-7.8 0-3.9 2.5-7.8 0-3.7 2.5-7.7 0v-1.5c0-7.5 6-12 15.5-12z" fill={hi} />
        <path d="M9 30.5l4 .8M31 30.5l-4 .8" stroke={ground} strokeWidth="1.3" strokeLinecap="round" opacity=".45" />
        <Eyes at={[14.3, 25.7]} y={20} size={3} mood={mood} />
        <Mouth y={28} mood={mood} />
      </>
    ),
  },
];
