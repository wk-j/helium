"use client";
import { type ReactNode, useState } from "react";
import { moveWithArrows } from "./arrows.ts";
import type { Attributes } from "./attributes.ts";
import { SearchField } from "./form.tsx";
import { Link } from "./link.tsx";
import type { Tone } from "./tone.ts";

interface SearchBoxProps extends Attributes {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  /** What was found: ResultGroup with Hit. Nothing is shown while nothing is typed. */
  children?: ReactNode;
}

/** Searches everything. What it found lies over the page until one of it is chosen; on a phone it takes the place of the page. */
export function SearchBox({ label = "Search", value, onChange, children, ...rest }: SearchBoxProps) {
  const [open, setOpen] = useState(false);
  return (
    <div
      {...rest}
      className="he-search-box"
      role="search"
      onFocus={() => setOpen(true)}
      onBlur={({ currentTarget: box, relatedTarget }) => {
        // When the whole window loses the focus, the field is still the active element, and what was found stays.
        if (!box.contains(relatedTarget) && !box.contains(document.activeElement)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onChange("");
        moveWithArrows(event, "input, .he-hit");
      }}
      onClick={(event) => {
        if (!(event.target as Element).closest(".he-hit")) return;
        setOpen(false);
        onChange("");
      }}
    >
      <SearchField
        label={label}
        value={value}
        onChange={(typed) => {
          setOpen(true);
          onChange(typed);
        }}
        slash
      />
      {open && value.trim() && children && (
        // Focusable, so that a press on it does not count as leaving.
        <div className="he-search-results" tabIndex={-1}>
          {children}
        </div>
      )}
    </div>
  );
}

/** What was found of one kind, and how many there are. */
export const ResultGroup = ({ title, count, children, ...rest }: { title: string; count: number; children: ReactNode } & Attributes) => (
  <section {...rest}>
    <h2>
      {title} <span>{count}</span>
    </h2>
    {children}
  </section>
);

interface HitProps extends Attributes {
  to: string;
  face?: ReactNode;
  name: ReactNode;
  sub?: ReactNode;
  side?: ReactNode;
  tone?: Tone;
}

/** One thing that was found. */
export const Hit = ({ to, face, name, sub, side, tone = "soft", ...rest }: HitProps) => (
  <Link {...rest} to={to} className="he-hit" data-face={face !== undefined || undefined}>
    {face}
    <span className="he-row-name">{name}</span>
    {side && (
      <span className="he-row-side" data-tone={tone}>
        {side}
      </span>
    )}
    {sub && <span className="he-row-sub">{sub}</span>}
  </Link>
);

/** Text with the words of a query marked, wherever they are in it. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return text;
  const any = new RegExp(`(${words.sort((a, b) => b.length - a.length).map((w) => w.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&")).join("|")})`, "gi");
  return text.split(any).map((part, i) => (i % 2 ? <mark key={i} className="he-marked">{part}</mark> : part));
}
