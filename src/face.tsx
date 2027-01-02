"use client";
import { createContext, type ReactNode, useContext, useLayoutEffect, useMemo } from "react";
import { animals } from "./animals.tsx";
import type { Attributes } from "./attributes.ts";
import type { CreatureSet, Mood } from "./creature.tsx";
import type { Tone } from "./tone.ts";

const moods: Record<Tone, Mood> = { pass: "well", fail: "upset", blocked: "away", quiet: "asleep", running: "waiting", soft: "waiting" };
const allMoods = ["well", "upset", "asleep", "waiting", "away"] as const;
/** How many there are in face.css. */
const coats = 8;

/** Every creature of these sets in every mood, once. Helium puts them on the page, and each Face refers to one. */
export const CreatureShapes = ({ sets }: { sets: readonly CreatureSet[] }) => (
  <defs>
    <clipPath id="he-face">
      <circle cx="20" cy="20" r="20" />
    </clipPath>
    {sets.flat().flatMap(({ kind, draw }) =>
      allMoods.map((mood) => (
        <g id={`he-${kind}-${mood}`} key={`${kind}-${mood}`}>
          <circle cx="20" cy="20" r="20" fill="var(--ground)" />
          <g clipPath="url(#he-face)">{draw(mood)}</g>
        </g>
      )),
    )}
  </defs>
);

export interface Creature {
  /** Its name in the set it is from, such as owl. */
  kind: string;
  /** One of eight, from 0. */
  coat: number;
}

/** Where a name would like to be among the creatures, so that it seldom changes when others come and go. */
function wish(name: string, size: number) {
  let sum = 7;
  for (const c of name) sum = (sum * 31 + c.codePointAt(0)!) % 9973;
  return sum % size;
}

/** Gives each name a creature of its own. The ninth and later ones have another colour. The order matters: put the oldest first. */
export function castOf(names: Iterable<string>, set: CreatureSet = animals): ReadonlyMap<string, Creature> {
  const cast = new Map<string, Creature>();
  const size = set.length;
  let taken = new Set<number>();
  for (const name of names) {
    if (cast.has(name)) continue;
    const round = Math.floor(cast.size / size);
    if (cast.size % size === 0) taken = new Set();
    let at = wish(name, size);
    while (taken.has(at)) at = (at + 1) % size;
    taken.add(at);
    cast.set(name, { kind: set[at]!.kind, coat: (at + round * 3) % coats });
  }
  return cast;
}

const CastContext = createContext<ReadonlyMap<string, Creature>>(new Map());
/** The set that the faces in it are from. */
export const SetContext = createContext(animals);
/** Puts one more set on the page. */
export const AddSetContext = createContext<(set: CreatureSet) => void>(() => {});

interface CastProps {
  names: readonly string[];
  /** Where its creatures are from, when that is not the set of the app. */
  set?: CreatureSet;
  children: ReactNode;
}

/** Gives the names on a page their creatures, so that no two look alike. Without it, a Face goes by its name alone. */
export function Cast({ names, set, children }: CastProps) {
  const around = useContext(SetContext);
  const add = useContext(AddSetContext);
  const own = set ?? around;
  // Before the browser paints, so that no face is empty at first.
  useLayoutEffect(() => {
    if (own !== around) add(own);
  }, [own, around, add]);
  const key = names.join("\n");
  const cast = useMemo(() => castOf(key.split("\n"), own), [key, own]);
  return (
    <SetContext value={own}>
      <CastContext value={cast}>{children}</CastContext>
    </SetContext>
  );
}

export interface FaceProps extends Attributes {
  name: string;
  /** How it is. */
  tone?: Tone;
  /** When its face should say something else than the tone does. */
  mood?: Mood;
  size?: number;
  /** A ring in the colour of the tone. */
  ringed?: boolean;
}

/** The creature of a name. */
export function Face({ name, tone = "pass", mood = moods[tone], size = 28, ringed, ...rest }: FaceProps) {
  const set = useContext(SetContext);
  const at = wish(name, set.length);
  const creature = useContext(CastContext).get(name) ?? { kind: set[at]!.kind, coat: at % coats };
  // Clear of the face and its ring, up and to the right. There is less room beside a face than above it.
  const clear = (ringed ? 20 + 220 / size : 20) + 2.8;
  return (
    <svg {...rest} className="he-face" data-coat={creature.coat} data-tone={tone} data-ringed={ringed || undefined} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <title>{name}</title>
      <circle className="he-face-rim" cx="20" cy="20" r={ringed ? 20 + 170 / size : 20} />
      <use href={`#he-${creature.kind}-${mood}`} />
      {mood === "asleep" && (
        <path className="he-face-zzz" transform={`translate(${20 + clear * 0.574} ${20 - clear * 0.819}) scale(${Math.min(1, 50 / size)})`} d="M0-6h5.6L0 0h5.6M8-12.2h3.6L8-8.2h3.6" />
      )}
    </svg>
  );
}

/** Several of them, overlapping, and how many more there are. */
export const Faces = ({ of, most = 4, size = 22, ...rest }: { of: readonly { name: string; tone?: Tone }[]; most?: number; size?: number } & Attributes) => (
  <span {...rest} className="he-faces">
    {of.slice(0, most).map(({ name, tone }) => (
      <Face key={name} name={name} tone={tone} size={size} />
    ))}
    {of.length > most && <small>+{of.length - most}</small>}
  </span>
);
