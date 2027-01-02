import type { ReactNode } from "react";

/*
 * Things that come up again and again, such as the services of a project or the checks of a run, each have a creature, so
 * one is found in any list without reading. Its face says how it is; the same always stands beside it in words.
 */
export type Mood = "well" | "upset" | "asleep" | "waiting" | "away";

/** Creatures that go together. Each is drawn on 40 by 40, and no other set has one of the same name. */
export type CreatureSet = readonly { readonly kind: string; readonly draw: (mood: Mood) => ReactNode }[];

const ink = "#140f22";
/** The colours of its coat: a light one, a dark one, and the one behind it. */
export const hi = "var(--hi)";
export const lo = "var(--lo)";
export const ground = "var(--ground)";

/** A brow rises to the middle of the face, where 20 is. An eye that is there has one that rises to its own middle. */
const brow = (x: number, y: number) => (x < 20 ? `M${x - 4} ${y}l7.2-2.4` : x > 20 ? `M${x + 4} ${y}l-7.2-2.4` : `M${x - 4.4} ${y}l4.4-2.4 4.4 2.4`);

export function Eyes({ at, y, size, mood }: { /** Where each is, from the left. */ at: readonly number[]; y: number; size: number; mood: Mood }) {
  if (mood === "asleep") return <path d={at.map((x) => `M${x - 3.4} ${y}q3.4 3.6 6.8 0`).join("")} fill="none" stroke={ink} strokeWidth="1.9" strokeLinecap="round" />;
  const aside = mood === "away" ? -1.6 : 0;
  const up = mood === "waiting" ? 1.5 : 0;
  return (
    <>
      {at.map((x) => (
        <g key={x}>
          <circle cx={x + aside} cy={y - up} r={size} fill={ink} />
          <circle cx={x + aside * 1.6 + 1} cy={y - up * 1.6 - 1} r={size * 0.34} fill="#fff" />
        </g>
      ))}
      {mood === "upset" && <path d={at.map((x) => brow(x, y - size - 1.6)).join("")} fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />}
    </>
  );
}

export function Mouth({ x = 20, y, mood }: { x?: number; y: number; mood: Mood }) {
  if (mood === "asleep") return <circle cx={x} cy={y + 1.4} r="1.7" fill={ink} />;
  const flat = `M${x - 2.8} ${y + 1.4}h5.6`;
  const shape = { well: `M${x - 3.4} ${y}q3.4 3.8 6.8 0`, upset: `M${x - 3.4} ${y + 2.6}q3.4-4 6.8 0`, waiting: flat, away: flat }[mood];
  return <path d={shape} fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />;
}
