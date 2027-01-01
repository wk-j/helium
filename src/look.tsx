"use client";
import { type ReactNode, useSyncExternalStore } from "react";
import type { Attributes } from "./attributes.ts";
import { Segments } from "./button.tsx";
import { Menu } from "./overlay.tsx";

/** The first of each is what applies when nothing was chosen. */
export const themes = ["argon", "paper", "slate", "moss", "plum", "contrast"] as const;
export const modes = ["auto", "light", "dark"] as const;
export type Theme = (typeof themes)[number];
export type Mode = (typeof modes)[number];

const first = { theme: themes[0], mode: modes[0] };

function choose(kind: "theme" | "mode", value: string) {
  const { dataset } = document.documentElement;
  const key = `${dataset.look ?? "helium"}-${kind}`;
  if (value === first[kind]) {
    delete dataset[kind];
    localStorage.removeItem(key);
  } else {
    dataset[kind] = value;
    localStorage.setItem(key, value);
  }
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme", "data-mode"] });
  return () => observer.disconnect();
}
const use = (kind: "theme" | "mode") =>
  useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset[kind] || first[kind],
    () => first[kind],
  );

/** The theme, whether it is light or dark, and how to choose others. look.js applies the choice when a page loads. */
export function useLook() {
  return {
    theme: use("theme") as Theme,
    mode: use("mode") as Mode,
    setTheme: (theme: Theme) => choose("theme", theme),
    setMode: (mode: Mode) => choose("mode", mode),
  };
}

/** The choices themselves, for a menu or a page of settings. */
export function LookChoices(rest: Attributes) {
  const { theme, mode, setTheme, setMode } = useLook();
  return (
    <div {...rest} className="he-look">
      <Segments label="Light or dark" value={mode} onChange={setMode} choices={modes.map((value) => ({ value, label: value }))} wide />
      <div role="radiogroup" aria-label="Theme">
        {themes.map((value) => (
          <label key={value} className="he-look-theme">
            <input type="radio" name="he-theme" checked={value === theme} onChange={() => setTheme(value)} />
            <span className="he-look-swatch" data-theme={value} />
            {value}
          </label>
        ))}
      </div>
    </div>
  );
}

/** The button for the theme, and for light or dark. What an app has besides goes below. */
export const LookMenu = ({ children, ...rest }: { children?: ReactNode } & Attributes) => (
  <Menu {...rest} icon="theme" label="Theme" width={232}>
    <LookChoices />
    {children}
  </Menu>
);
