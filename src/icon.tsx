import type { Attributes } from "./attributes.ts";
import { classes } from "./classes.ts";
import type { Tone } from "./tone.ts";

const icons = {
  pass: "M4 8.5l3 3 5.5-7",
  fail: "M4 4l8 8M12 4l-8 8",
  quiet: "M8 2.5a5.5 5.5 0 1 0 .01 0M8 5.2v3l2 1.2",
  blocked: "M4 8h8",
  running: "M8 3a5 5 0 1 1-5 5",
  soft: "M8 8h.01",
  search: "M10.5 10.5L14 14M7 2.5a4.5 4.5 0 1 0 .01 0",
  pin: "M8 14v-4M4 10h8l-1.5-3V3h-5v4z",
  chevron: "M6 4l4 4-4 4",
  copy: "M6 6h7.5v7.5H6zM3 10V2.5h7.5",
  theme: "M8 2.5a5.5 5.5 0 1 0 .01 0",
  more: "M3.5 8h.01M8 8h.01M12.5 8h.01",
  plus: "M8 3.5v9M3.5 8h9",
  person: "M8 8.2a2.7 2.7 0 1 0-.01 0M3 13.5c.6-3 2.6-3.8 5-3.8s4.4.8 5 3.8",
  lock: "M4 7.5h8v6H4zM5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5",
  unlock: "M4 7.5h8v6H4zM5.5 7.5V5a2.5 2.5 0 0 1 4.8-1",
  next: "M4 3l7 5-7 5zM13 3v10",
  previous: "M12 3L5 8l7 5zM3 3v10",
  pause: "M5.5 3.5v9M10.5 3.5v9",
  resume: "M5 3l7.5 5L5 13z",
  file: "M4 2.5h5l3 3v8H4zM9 2.5v3h3",
  download: "M8 2.5V10M4.700 6.900L8 10.200l3.300-3.300M3 13.500h10",
  external: "M9.500 3H13v3.500M13 3L7.500 8.500M7 4H3v9h9V9",
  pen: "M3 13l.7-3L10.500 3.200l2.300 2.300L6 12.300zM9 4.700l2.300 2.300",
  stop: "M4.200 4.200h7.600v7.600H4.200z",
  hand: "M5 9V3.600a1.300 1.300 0 0 1 2.600 0V8M7.600 7V2.300a1.300 1.300 0 0 1 2.600 0V8M10.200 7.500V3.800a1.300 1.300 0 0 1 2.600 0v6.700c0 3-1.800 5-4.600 5-2.200 0-3.300-1-4.300-2.700L2 9.700a1.250 1.250 0 0 1 2.100-1.300L5 9.600",
  grip: "M6 4h.01M10 4h.01M6 8h.01M10 8h.01M6 12h.01M10 12h.01",
} satisfies Record<Tone, string> & Record<string, string>;

export type IconName = keyof typeof icons;

/** An icon of the app's own, as the path of one line on 16 by 16: "M3 8h10". */
export type IconPath = `M${string}`;

export const iconNames = Object.keys(icons) as IconName[];

const isOwn = (name: IconName | IconPath): name is IconPath => !(name in icons);

/** Each tone is also the name of an icon. An icon has the colour of the text around it. */
export function Icon({ name, size = 14, className, ...rest }: { name: IconName | IconPath; size?: number; className?: string } & Attributes) {
  return (
    <svg {...rest} className={classes("he-icon", className)} data-icon={isOwn(name) ? undefined : name} width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path d={isOwn(name) ? name : icons[name]} />
      {name === "theme" && <path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor" />}
    </svg>
  );
}
