import type { KeyboardEvent } from "react";

/** Lets the up and down keys go from one to the next of what a selector names in an element. Text fields of several lines keep their keys. */
export function moveWithArrows(event: KeyboardEvent<HTMLElement>, items: string) {
  const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
  if (!step || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  if ((event.target as Element).matches('textarea, select, input[type="radio"]')) return;
  const all = [...event.currentTarget.querySelectorAll<HTMLElement>(items)];
  const at = all.indexOf(document.activeElement as HTMLElement);
  const next = at < 0 ? all.at(step > 0 ? 0 : -1) : all[at + step];
  if (!next) return;
  event.preventDefault();
  next.focus();
}

/** Lets the left and right keys go from a group to the one beside it, to what stands as far down in it. */
export function moveBetweenGroups(event: KeyboardEvent<HTMLElement>, groups: string, items: string) {
  const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
  if (!step || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const own = (event.target as Element).closest(groups);
  const itemsOf = (group: Element) => [...group.querySelectorAll<HTMLElement>(items)];
  const at = own ? itemsOf(own).indexOf(event.target as HTMLElement) : -1;
  const all = [...event.currentTarget.querySelectorAll(groups)];
  const next = at < 0 ? undefined : all[all.indexOf(own!) + step];
  if (!next) return;
  event.preventDefault();
  const there = itemsOf(next);
  (there[at] ?? there.at(-1))?.focus();
}
