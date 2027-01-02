"use client";
import { type ComponentType, type ReactNode, useCallback, useState } from "react";
import { animals } from "./animals.tsx";
import type { CreatureSet } from "./creature.tsx";
import { AddSetContext, CreatureShapes, SetContext } from "./face.tsx";
import { LinkContext, type LinkProps } from "./link.tsx";

interface HeliumProps {
  /** The link of the app's router. It gets an href. */
  link?: ComponentType<LinkProps> | "a";
  /** The set that the creatures of the app are from. */
  creatures?: CreatureSet;
  children: ReactNode;
}

/** Goes around an app, once. */
export function Helium({ link = "a", creatures = animals, children }: HeliumProps) {
  /** What a Cast somewhere on the page asked for. */
  const [others, setOthers] = useState<readonly CreatureSet[]>([]);
  const add = useCallback((set: CreatureSet) => setOthers((sets) => (sets.includes(set) ? sets : [...sets, set])), []);
  return (
    <LinkContext value={link}>
      <svg className="he-creatures" width="0" height="0" aria-hidden="true">
        <CreatureShapes sets={[creatures, ...others.filter((set) => set !== creatures)]} />
      </svg>
      <AddSetContext value={add}>
        <SetContext value={creatures}>{children}</SetContext>
      </AddSetContext>
    </LinkContext>
  );
}
