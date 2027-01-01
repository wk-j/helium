"use client";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { Attributes } from "./attributes.ts";
import type { Hue } from "./hue.ts";
import { Link } from "./link.tsx";
import { Swatch } from "./meter.tsx";
import { Menu, MenuItem } from "./overlay.tsx";

export interface TabProps extends Attributes {
  to: string;
  name: string;
  /** Puts a Swatch before the name. */
  hue?: Hue;
  /** It is the one that is open. */
  current?: boolean;
}

/** One of Tabs. It can also stand alone among the tools of a Shell that has tabs, for a place that is not one of them. */
export const Tab = ({ to, name, hue, current, ...rest }: TabProps) => (
  <Link {...rest} to={to} className="he-tab" title={name} aria-current={current ? "page" : undefined}>
    {hue && <Swatch hue={hue} />}
    <span data-name={name}>{name}</span>
  </Link>
);

const gap = 4; // in pixels, as in tabs.css

/**
 * How many tabs there is room for besides the chosen one, which is always shown. They are taken in their order, up to the first
 * that does not fit. When some do not, the button of their menu needs room, too. All widths are with the gap after them.
 */
export function countThatFit(widths: readonly number[], chosen: number, room: number, more: number) {
  const others = widths.filter((_, i) => i !== chosen);
  let left = room - (widths[chosen] ?? 0);
  if (others.reduce((sum, width) => sum + width, 0) <= left) return others.length;
  left -= more;
  const end = others.findIndex((width) => (left -= width) < 0);
  return end < 0 ? others.length : end;
}

interface TabsProps extends Attributes {
  /** What they are, such as "Projects". */
  label: string;
  of: readonly TabProps[];
  /** After the last one, such as an IconButton that makes another. */
  children?: ReactNode;
}

/** Places to go between, such as projects: the tabs of a Shell. The open one runs into the sheet. Those there is no room for are in a menu. */
export function Tabs({ label, of, children, ...rest }: TabsProps) {
  const nav = useRef<HTMLElement>(null);
  const [count, setCount] = useState(Infinity);
  const chosen = of.findIndex((tab) => tab.current);
  const places = of.map((tab) => tab.to).join(" ");
  useLayoutEffect(() => {
    // The tabs, also those left out, then the button of the menu, and last what comes after them.
    const parts = [...nav.current!.children].filter((part) => !part.matches("[popover]"));
    const measure = () => {
      const widths = parts.map((part) => part.getBoundingClientRect().width + gap);
      const [more, end] = widths.splice(-2) as [number, number];
      setCount(countThatFit(widths, chosen, nav.current!.getBoundingClientRect().width + gap - end, more));
    };
    measure();
    // A tab gets another width with its name, and when the font has come.
    const watch = new ResizeObserver(measure);
    for (const part of [nav.current!, ...parts]) watch.observe(part);
    return () => watch.disconnect();
  }, [places, chosen, count]);

  const out = new Set(of.filter((_, i) => i !== chosen).slice(count));
  return (
    <nav {...rest} ref={nav} className="he-tabs" aria-label={label} data-first={of.find((tab) => !out.has(tab))?.current || undefined} data-tight={count === 0 || undefined}>
      {/* One that is left out stays to be measured, without what a test would find it by: that is on its item in the menu. */}
      {of.map((tab) => (out.has(tab) ? <Tab key={tab.to} to={tab.to} name={tab.name} hue={tab.hue} data-out /> : <Tab key={tab.to} {...tab} />))}
      <Menu label={label} button={`${out.size} more`} align="start" width={240} data-out={!out.size || undefined}>
        {[...out].map(({ name, hue, current, ...tab }) => (
          <MenuItem key={tab.to} {...tab}>
            {hue && <Swatch hue={hue} />}
            {name}
          </MenuItem>
        ))}
      </Menu>
      <div className="he-tabs-end">{children}</div>
    </nav>
  );
}
