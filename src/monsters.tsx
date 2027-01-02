"use client"; // so that a server component can give it to Helium
import { type CreatureSet, Eyes, ground, hi, lo, Mouth } from "./creature.tsx";

export const monsters: CreatureSet = [
  {
    kind: "cyclops",
    draw: (mood) => (
      <>
        <path d="M9 15L8.5 5l8 5zM31 15l.5-10-8 5z" fill="#ffe2b0" />
        <path d="M4 40V23.5a16 15 0 0 1 32 0V40z" fill={hi} />
        <circle cx="20" cy="20.5" r="8.3" fill="#fff" />
        <Eyes at={[20]} y={20.5} size={4.4} mood={mood} />
        <Mouth y={31.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "slime",
    draw: (mood) => (
      <>
        <path d="M20 3.5c2 7.5 15.5 11 15.5 23.5 0 7.5-6 11-15.5 11S4.5 34.5 4.5 27C4.5 14.5 18 11 20 3.5z" fill={hi} />
        <path d="M9.5 22.5q1-4.5 4.5-7.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".6" />
        <circle cx="30" cy="31" r="1.9" fill={ground} opacity=".5" />
        <circle cx="10.5" cy="32" r="1.4" fill={ground} opacity=".5" />
        <Eyes at={[14.5, 25.5]} y={24} size={3.2} mood={mood} />
        <Mouth y={28.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "yeti",
    draw: (mood) => (
      <>
        <path d="M10 14Q5 11 7 5q4 1 7 6zM30 14q5-3 3-9-4 1-7 6z" fill={lo} />
        <path d="M20 5l3.5 4 5-1 .8 5 4.7 2.5-2 4.5 3 4.5-3.5 3.5 1 5.5-3.5 2V40H11v-4.5l-3.5-2 1-5.5L5 24.5 8 20l-2-4.5 4.7-2.5.8-5 5 1z" fill="#eef7ff" />
        <path d="M9.5 23.5q0-7 5.5-7 3 0 5 2 2-2 5-2 5.5 0 5.5 7 0 9-10.5 9t-10.5-9z" fill={hi} />
        <Eyes at={[15, 25]} y={23} size={2.8} mood={mood} />
        <Mouth y={27} mood={mood} />
      </>
    ),
  },
  {
    kind: "alien",
    draw: (mood) => (
      <>
        <path d="M12 26L9 13M20 24V12M28 26l3-13" stroke={hi} strokeWidth="3.4" />
        <path d="M5 40v-7a15 12 0 0 1 30 0v7z" fill={hi} />
        <circle cx="9" cy="13" r="5.2" fill="#fff" />
        <circle cx="20" cy="11" r="5.2" fill="#fff" />
        <circle cx="31" cy="13" r="5.2" fill="#fff" />
        <Eyes at={[9.3, 30.7]} y={13} size={2.8} mood={mood} />
        <Eyes at={[20]} y={11} size={2.8} mood={mood} />
        <circle cx="10.5" cy="32" r="1.7" fill={ground} opacity=".5" />
        <circle cx="29.5" cy="32" r="1.7" fill={ground} opacity=".5" />
        <Mouth y={28.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "fuzzball",
    draw: (mood) => (
      <>
        <path
          d="M20 3l2.9 5.1 4.9-3.3.4 5.9 5.9-.9-2.2 5.5 5.6 1.7-4.3 4 4.3 4-5.6 1.7 2.2 5.5-5.9-.9-.4 5.9-4.9-3.3L20 39l-2.9-5.1-4.9 3.3-.4-5.9-5.9.9 2.2-5.5L2.5 25l4.3-4-4.3-4 5.6-1.7-2.2-5.5 5.9.9.4-5.9 4.9 3.3z"
          fill={hi}
          stroke={hi}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="10.8" cy="25" r="1.9" fill={lo} opacity=".45" />
        <circle cx="29.2" cy="25" r="1.9" fill={lo} opacity=".45" />
        <Eyes at={[14.5, 25.5]} y={20} size={3.3} mood={mood} />
        <Mouth y={25} mood={mood} />
      </>
    ),
  },
  {
    kind: "ghost",
    draw: (mood) => (
      <>
        <path d="M7 36.5V19a13 14 0 0 1 26 0v17.5l-4.3-3.7-4.4 3.7-4.3-3.7-4.3 3.7-4.4-3.7z" fill="#f4f6ff" />
        <path d="M28 7.5A13 14 0 0 1 33 19v17.5l-4.3-3.7q2.3-13-.7-25.3z" fill={hi} />
        <circle cx="11" cy="24.5" r="1.9" fill={hi} />
        <circle cx="26.5" cy="24.5" r="1.9" fill={hi} />
        <Eyes at={[13.5, 24.5]} y={19} size={3.1} mood={mood} />
        <Mouth x={19} y={24.5} mood={mood} />
      </>
    ),
  },
  {
    kind: "ogre",
    draw: (mood) => (
      <>
        <path d="M10 19Q1.5 16 5.5 7.5 8 13 14 13zM30 19q8.5-3 4.5-11.5Q32 13 26 13z" fill="#ffe2b0" />
        <path d="M15.5 12l1.5-7 3 3.5L23 5l1.5 7z" fill={lo} />
        <path d="M6.5 23.5a13.5 13.5 0 0 1 27 0V28q0 11.5-13.5 11.5T6.5 28z" fill={hi} />
        <Eyes at={[14.3, 25.7]} y={21} size={2.9} mood={mood} />
        <Mouth y={28.5} mood={mood} />
        <path d="M11.5 32.5l1.3-6 2.5 5.3zM28.5 32.5l-1.3-6-2.5 5.3z" fill="#fff" />
        <path d="M11 32.5q9 3.5 18 0" fill="none" stroke={lo} strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
  {
    kind: "mummy",
    draw: (mood) => (
      <>
        <path d="M6 40V20.5a14 16 0 0 1 28 0V40z" fill="#f1e9dc" />
        <path d="M10 10.5l17-4M7 16l24.5-5.5M6 30.5l28 3M6 37.5l28-6" stroke={hi} strokeWidth="1.7" />
        <path d="M6 17.5l28-2v12l-28-1z" fill={lo} />
        <circle cx="14" cy="21.8" r="4.6" fill="#fff" />
        <circle cx="26" cy="21.8" r="4.6" fill="#fff" />
        <Eyes at={[14.3, 25.7]} y={21.8} size={2.8} mood={mood} />
      </>
    ),
  },
];
