"use client";
import { createContext, type DragEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { Icon } from "./icon.tsx";

/** Whether the rows drawn here can be moved. It is not meant for rows that are in such a row. */
export const Movable = createContext(false);

export type OnMove = (from: number, to: number) => void;

/** Puts one of several things in another place, in the way that onMove of List and Folds means it: to is its place in the new order. */
export function moved<T>(all: readonly T[], from: number, to: number): T[] {
  const next = [...all];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

const rowsOf = (list: Element) => [...list.querySelectorAll<HTMLElement>("[data-movable]")].filter((row) => row.parentElement!.closest("[data-moves]") === list);

/** The row whose grip it is. */
const rowOf = (target: EventTarget) => (target instanceof Element ? target.closest(".he-grip")?.closest<HTMLElement>("[data-movable]") : undefined);

/** Before which row something would go that is let go at this height. After the last one it is their number. */
function gapAt(rows: readonly HTMLElement[], y: number) {
  const at = rows.findIndex((row) => {
    const { top, height } = row.getBoundingClientRect();
    return y < top + height / 2;
  });
  return at < 0 ? rows.length : at;
}

/** Lets the rows of a list be put in another order: dragged by their grips, or with the arrow keys on them. */
export function useMoves(onMove?: OnMove) {
  const dragged = useRef<HTMLElement>(undefined);
  /** How far down the line is that shows where the row would go. */
  const [line, setLine] = useState<number>();
  /** Where the keys moved a row to. */
  const [said, setSaid] = useState("");
  // What is dragged is in view; what the keys move may leave it.
  useEffect(() => {
    if (said) document.activeElement?.closest("[data-movable]")?.scrollIntoView({ block: "nearest" });
  }, [said]);

  const over = () => {
    delete dragged.current?.dataset.moving;
    dragged.current = undefined;
    setLine(undefined);
  };
  const onDragStart = (event: DragEvent<HTMLElement>) => {
    const row = rowOf(event.target);
    if (!row || !rowsOf(event.currentTarget).includes(row)) return;
    dragged.current = row;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", row.querySelector(".he-row-name")?.textContent ?? "");
    event.dataTransfer.setDragImage(row, 16, 16);
  };
  const onDragOver = (event: DragEvent<HTMLElement>) => {
    const row = dragged.current;
    if (!row) return;
    event.preventDefault();
    row.dataset.moving = ""; // not before the browser has taken the picture that it drags
    const list = event.currentTarget;
    const rows = rowsOf(list);
    const next = rows[gapAt(rows, event.clientY)];
    const y = next ? next.getBoundingClientRect().top : rows.at(-1)!.getBoundingClientRect().bottom;
    setLine(Math.round(y - list.getBoundingClientRect().top + list.scrollTop));
  };
  const onDragLeave = (event: DragEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setLine(undefined);
  };
  const onDrop = (event: DragEvent<HTMLElement>) => {
    const row = dragged.current;
    if (!row) return;
    event.preventDefault();
    const rows = rowsOf(event.currentTarget);
    const from = rows.indexOf(row);
    const gap = gapAt(rows, event.clientY);
    const to = gap > from ? gap - 1 : gap;
    over();
    if (from >= 0 && to !== from) onMove!(from, to);
  };
  /** Comes before other keys of the list, which leave alone what was prevented here. */
  const moveWithKeys = (event: KeyboardEvent<HTMLElement>) => {
    const row = onMove && rowOf(event.target);
    if (!row || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const rows = rowsOf(event.currentTarget);
    const from = rows.indexOf(row);
    const to = { ArrowUp: from - 1, ArrowDown: from + 1, Home: 0, End: rows.length - 1 }[event.key];
    if (from < 0 || to === undefined) return;
    event.preventDefault();
    if (to === from || !rows[to]) return;
    onMove(from, to);
    setSaid(`${to + 1} of ${rows.length}`);
  };
  return { line, said, moveWithKeys, list: onMove && { "data-moves": "", onDragStart, onDragOver, onDragLeave, onDrop, onDragEnd: over } };
}

/** What a row is taken by. Of is the id of its name. Not a button element, which Firefox does not let one drag. */
export function Grip({ of }: { of: string }) {
  const id = useId();
  return (
    <span id={id} className="he-grip" role="button" tabIndex={0} draggable aria-label="Move" aria-labelledby={`${id} ${of}`} title="Drag it, or press the arrow keys">
      <Icon name="grip" />
    </span>
  );
}
