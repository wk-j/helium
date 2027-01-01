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
