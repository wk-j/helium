"use client";
import { type KeyboardEvent, type ReactNode, useContext, useEffect, useId, useRef, useState } from "react";
import { moveWithArrows } from "./arrows.ts";
import type { Attributes } from "./attributes.ts";
import { Button } from "./button.tsx";
import { Icon } from "./icon.tsx";
import { Link } from "./link.tsx";
import { Grip, Movable, type OnMove, useMoves } from "./move.tsx";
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

/** Lets the up and down keys go through the rows of a list. What stands beside a row, such as a menu, keeps its keys. */
export function goThroughRows(event: KeyboardEvent<HTMLElement>) {
  if (!(event.target as Element).closest(".he-row-tools")) moveWithArrows(event, ".he-row:not(label), .he-row > input");
}

interface ListProps extends Attributes {
  label: string;
  /** Lets one put its rows in another order: dragged by a grip, or with the arrow keys on that. It tells which row goes to which place, counted from 0; moved does it to an array. */
  onMove?: OnMove;
  children: ReactNode;
}

/** Rows that each open something. It scrolls by itself, fades where it goes on, and the arrow keys go through it. */
export function List({ label, onMove, children, ...rest }: ListProps) {
  const nav = useCurrentInView<HTMLElement>();
  const { line, said, list, moveWithKeys } = useMoves(onMove);
  return (
    <nav
      {...rest}
      {...list}
      ref={nav}
      className="he-list"
      aria-label={label}
      onKeyDown={(event) => {
        moveWithKeys(event);
        goThroughRows(event);
      }}
    >
      <ul>
        <Movable value={onMove !== undefined}>{children}</Movable>
      </ul>
      {line !== undefined && <i className="he-move-line" style={{ top: line }} />}
      {onMove && (
        <span className="he-only-read" role="status">
          {said}
        </span>
      )}
    </nav>
  );
}

/** Rows of a List that belong together. */
export const RowGroup = ({ title, note, tone, children, ...rest }: { title: ReactNode; note?: ReactNode; tone?: Tone; children: ReactNode } & Attributes) => (
  <li {...rest}>
    <h3 className="he-group" data-tone={tone}>
      {title}
      {note && <span>{note}</span>}
    </h3>
    <ul>{children}</ul>
  </li>
);

interface RowProps extends Attributes {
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
  /** In a line of its own below that, for a list with room for three: how it begins. */
  preview?: ReactNode;
  /** More in its last line, such as Faces or Avatars. */
  children?: ReactNode;
  /** At its end, for what can be done with it besides opening it: a Menu, or an IconButton. They are always there, so that one also finds them without a mouse. */
  tools?: ReactNode;
  /** Gives the row a box. Then pressing it chooses it, and its tools are gone. */
  onChoose?: (chosen: boolean) => void;
  /** It is one of those that were chosen. */
  chosen?: boolean;
  /** It can be neither opened nor chosen now, and why, for a pointer resting on it. */
  not?: string | false;
}

/** Also what comes of `is && …` is nothing. */
const isThere = (part: ReactNode) => part !== undefined && part !== false;

/** What a row shows, whatever pressing it does. The id is that of its name. */
const look = ({ title, face, name, sub, side, tone = "soft", preview, children, ...rest }: Omit<RowProps, "to" | "onClick" | "current" | "tools" | "chosen" | "onChoose" | "not">, id?: string) => ({
  ...rest,
  className: "he-row he-joined",
  title,
  "data-face": face !== undefined || undefined,
  "data-short": !isThere(sub) || undefined,
  children: (
    <>
      {face}
      <span id={id} className="he-row-name">
        {name}
      </span>
      {isThere(sub) && <span className="he-row-sub">{sub}</span>}
      {isThere(side) && (
        <span className="he-row-side" data-tone={tone}>
          {side}
        </span>
      )}
      {isThere(preview) && <span className="he-row-preview">{preview}</span>}
      {children}
    </>
  ),
});

/** A row of a List. The chosen one has the colour of what it opened, and runs into it. Without sub it is one line high. */
export function Row({ to, onClick, current, tools, chosen = false, onChoose, not, ...shown }: RowProps) {
  const id = useId();
  const isMovable = useContext(Movable);
  const { children, ...common } = look({ ...shown, title: not || shown.title }, isMovable ? id : undefined);
  const hasTools = tools !== undefined && !onChoose;
  return (
    <li data-movable={isMovable ? "" : undefined} data-tools={hasTools ? "" : undefined}>
      {isMovable && <Grip of={id} />}
      {onChoose ? (
        <label {...common}>
          {children}
          <input type="checkbox" checked={chosen} disabled={Boolean(not)} onChange={() => onChoose(!chosen)} />
        </label>
      ) : to === undefined || not ? (
        <button type="button" {...common} onClick={not ? undefined : onClick} aria-disabled={not ? true : undefined} aria-current={current || undefined}>
          {children}
        </button>
      ) : (
        <Link {...common} to={to} onClick={onClick} aria-current={current ? "page" : undefined}>
          {children}
        </Link>
      )}
      {hasTools && <div className="he-row-tools">{tools}</div>}
    </li>
  );
}

interface MoreProps extends Attributes {
  /** Brings more of the list. Without it, this is the end, and only says why it is not all. */
  onMore?: () => void;
  /** It also brings more by itself, shortly before it comes into view. Leave it out after an error, so that it is not tried without end. */
  auto?: boolean;
  /** More is on its way. */
  busy?: boolean;
  /** "Show 20 more of 213", "Loading…", or "The newest 200 are shown". */
  children: ReactNode;
}

/** The end of a list that goes on. In a List it goes into an li. */
export function More({ onMore, auto, busy, children, ...rest }: MoreProps) {
  const end = useRef<HTMLDivElement>(null);
  // Begins anew each time it is drawn: what came may have left room for more.
  useEffect(() => {
    if (!onMore || !auto || busy) return;
    const near = "800px";
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        onMore();
      },
      { rootMargin: near, scrollMargin: near },
    );
    observer.observe(end.current!);
    return () => observer.disconnect();
  });
  return (
    <div {...rest} ref={end} className="he-more">
      {onMore ? (
        <Button busy={busy} onClick={() => onMore()}>
          {children}
        </Button>
      ) : (
        children
      )}
    </div>
  );
}

const foldRows = ".he-fold > .he-row";

/** Rows on a page that each open in place: put Fold in it. The arrow keys go from one to the next. */
export function Folds({ label, onMove, children, ...rest }: ListProps) {
  const { line, said, list, moveWithKeys } = useMoves(onMove);
  return (
    <>
      <ul
        {...rest}
        {...list}
        className="he-folds"
        aria-label={label}
        onKeyDown={(event) => {
          moveWithKeys(event);
          // What is open in a row keeps its keys: it may scroll, or be typed in.
          if ((event.target as Element).matches(foldRows)) moveWithArrows(event, foldRows);
        }}
      >
        <Movable value={onMove !== undefined}>{children}</Movable>
        {line !== undefined && <li className="he-move-line" style={{ top: line }} aria-hidden="true" />}
      </ul>
      {onMove && (
        <span className="he-only-read" role="status">
          {said}
        </span>
      )}
    </>
  );
}

interface FoldProps extends Attributes, Pick<RowProps, "title" | "face" | "name" | "sub" | "side" | "tone"> {
  /** It is open at first. With onToggle, it is open whenever this says so. */
  open?: boolean;
  onToggle?: (open: boolean) => void;
  /** What unfolds below the row. It is there only while it is open. Rows in it go into a ul. */
  children: ReactNode;
}

/** A row that opens in place, in Folds. In a List or a Sidebar it holds the rows that belong to it. */
export function Fold({ open = false, onToggle, title, face, name, sub, side, tone, children, ...rest }: FoldProps) {
  const id = useId();
  const isMovable = useContext(Movable);
  const [own, setOwn] = useState(open);
  const isOpen = onToggle ? open : own;
  return (
    <li {...rest} className="he-fold" data-open={isOpen || undefined} data-movable={isMovable ? "" : undefined}>
      {isMovable && <Grip of={id} />}
      <button type="button" {...look({ title, face, name, sub, side, tone, children: <Icon name="chevron" /> }, isMovable ? id : undefined)} aria-expanded={isOpen} onClick={() => (onToggle ?? setOwn)(!isOpen)} />
      {isOpen && (
        <div className="he-fold-in">
          <Movable value={false}>{children}</Movable>
        </div>
      )}
    </li>
  );
}
