"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { moveWithArrows } from "./arrows.ts";
import { Icon } from "./icon.tsx";
import { Link } from "./link.tsx";
import type { Tone } from "./tone.ts";

/** Keeps the chosen row of a list in view, without moving the page. */
export function useCurrentInView<E extends HTMLElement>() {
  const list = useRef<E>(null);
  const shown = useRef<Element>(null);
  useEffect(() => {
    const row = list.current?.querySelector("[aria-current]") ?? null;
    if (!row || row === shown.current) return;
    shown.current = row;
    const [a, b] = [list.current!.getBoundingClientRect(), row.getBoundingClientRect()];
    if (b.top < a.top + 40 || b.bottom > a.bottom - 40) list.current!.scrollTop += b.top - a.top - a.height / 3;
  });
  return list;
}

/** Rows that each open something. It scrolls by itself, fades where it goes on, and the arrow keys go through it. */
export function List({ label, children }: { label: string; children: ReactNode }) {
  const list = useCurrentInView<HTMLElement>();
  return (
    <nav ref={list} className="he-list" aria-label={label} onKeyDown={(event) => moveWithArrows(event, ".he-row")}>
      <ul>{children}</ul>
    </nav>
  );
}

/** Rows of a List that belong together. */
export const RowGroup = ({ title, note, tone, children }: { title: ReactNode; note?: ReactNode; tone?: Tone; children: ReactNode }) => (
  <li>
    <h3 className="he-group" data-tone={tone}>
      {title}
      {note && <span>{note}</span>}
    </h3>
    <ul>{children}</ul>
  </li>
);

interface RowProps {
  to?: string;
  onClick?: () => void;
  /** It is the one that is open. */
  current?: boolean;
  /** In full, what the row has no room for. */
  title?: string;
  /** At the left: a Face, or anything as large. */
  face?: ReactNode;
  name: ReactNode;
  /** Below the name. */
  sub?: ReactNode;
  /** At the right, in the colour of the tone. */
  side?: ReactNode;
  tone?: Tone;
  /** More in the line of sub, such as Faces. */
  children?: ReactNode;
}

/** What a row shows, whatever pressing it does. */
const look = ({ title, face, name, sub, side, tone = "soft", children }: Omit<RowProps, "to" | "onClick" | "current">) => ({
  className: "he-row he-joined",
  title,
  "data-face": face !== undefined || undefined,
  "data-short": sub === undefined || undefined,
  children: (
    <>
      {face}
      <span className="he-row-name">{name}</span>
      {sub !== undefined && <span className="he-row-sub">{sub}</span>}
      {side !== undefined && (
        <span className="he-row-side" data-tone={tone}>
          {side}
        </span>
      )}
      {children}
    </>
  ),
});

/** A row of a List. The chosen one has the colour of what it opened, and runs into it. Without sub it is one line high. */
export function Row({ to, onClick, current, ...shown }: RowProps) {
  const common = { ...look(shown), onClick };
  return <li>{to === undefined ? <button type="button" {...common} aria-current={current || undefined} /> : <Link {...common} to={to} aria-current={current ? "page" : undefined} />}</li>;
}

const foldRows = ".he-fold > .he-row";

/** Rows on a page that each open in place: put Fold in it. The arrow keys go from one to the next. */
export const Folds = ({ label, children }: { label: string; children: ReactNode }) => (
  <ul
    className="he-folds"
    aria-label={label}
    onKeyDown={(event) => {
      // What is open in a row keeps its keys: it may scroll, or be typed in.
      if ((event.target as Element).matches(foldRows)) moveWithArrows(event, foldRows);
    }}
  >
    {children}
  </ul>
);

interface FoldProps extends Pick<RowProps, "title" | "face" | "name" | "sub" | "side" | "tone"> {
  /** It is open at first. With onToggle, it is open whenever this says so. */
  open?: boolean;
  onToggle?: (open: boolean) => void;
  /** What unfolds below the row. It is there only while it is open. Rows in it go into a ul. */
  children: ReactNode;
}

/** A row that opens in place, in Folds. In a List or a Sidebar it holds the rows that belong to it. */
export function Fold({ open = false, onToggle, children, ...row }: FoldProps) {
  const [own, setOwn] = useState(open);
  const isOpen = onToggle ? open : own;
  return (
    <li className="he-fold" data-open={isOpen || undefined}>
      <button type="button" {...look({ ...row, children: <Icon name="chevron" /> })} aria-expanded={isOpen} onClick={() => (onToggle ?? setOwn)(!isOpen)} />
      {isOpen && <div className="he-fold-in">{children}</div>}
    </li>
  );
}
