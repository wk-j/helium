"use client";
import type { ComponentType, ReactNode } from "react";
import { CreatureShapes } from "./face.tsx";
import { LinkContext, type LinkProps } from "./link.tsx";

/** Goes around an app, once. */
export const Helium = ({ link = "a", children }: { /** The link of the app's router. It gets an href. */ link?: ComponentType<LinkProps> | "a"; children: ReactNode }) => (
  <LinkContext value={link}>
    <svg className="he-creatures" width="0" height="0" aria-hidden="true">
      <CreatureShapes />
    </svg>
    {children}
  </LinkContext>
);
