import type { Tone } from "./tone.ts";

/** Milliseconds since 1970, or a Date. */
export type Moment = number | Date;

export interface ClockSpan {
  from: Moment;
  /** Without it, it goes on to the end of the clock. */
  to?: Moment;
  tone: Tone;
  /** Dotted: in this time nothing holds. */
  open?: boolean;
  /** Said below its start, when there is room. */
  label?: string;
}

export interface ClockBead {
  at: Moment;
  tone: Tone;
  /** A small number on it, such as how many checks a run had. */
  label?: string | number;
  title: string;
  to?: string;
}

/** A moment that matters to all rows, such as a new build. */
export interface ClockMark {
  at: Moment;
  label: string;
}

interface Placed {
  x: number;
  /** Whether there is room for it on a wide clock, and on a narrow one. */
  wide: boolean;
  narrow: boolean;
}

export interface PlacedClock {
  now: number;
  ticks: (Placed & { text: string })[];
  marks: (Placed & { text: string })[];
  rows: {
    lines: { x: number; width: number; tone: Tone; open: boolean; ahead: boolean }[];
    beads: (ClockBead & { x: number })[];
    labels: (Placed & { text: string; tone: Tone; byMark: boolean })[];
  }[];
}

const hour = 3_600_000;
const stepsInHours = [0.25, 0.5, 1, 2, 3, 6, 12, 24, 48, 72, 120, 168, 336, 720, 1440, 2160, 4320, 8760, 17520, 43800];
const mostTicks = 7;
/** The least room, in pixels, that the lines have on a wide and on a narrow clock. What fits there, fits everywhere. */
const rooms = { wide: 560, narrow: 280 };
const letter = 7.2;
const widthOf = (text: string) => text.length * letter;

/** One line of words: takes what still has room. Words that would go past the end move back from it. */
function shelf(room: number) {
  const taken: [number, number][] = [];
  return (x: number, width: number, centred = false) => {
    const at = (x / 100) * room;
    const from = centred ? at - width / 2 : Math.max(0, Math.min(at, room - width));
    if (taken.some(([a, b]) => from < b + 8 && from + width > a - 8)) return false;
    taken.push([from, from + width]);
    return true;
  };
}

interface ClockInput {
  rows: readonly { spans: readonly ClockSpan[]; beads?: readonly ClockBead[] }[];
  marks?: readonly ClockMark[];
  now: Moment;
  from?: Moment;
  to?: Moment;
  locale?: string;
}

/**
 * Where everything stands on a clock, in percent. It goes from the first moment it has to show until now, or to the last one
 * after that. Words that would overlap are left out, separately for a wide and for a narrow clock.
 */
export function placeClock({ rows, marks = [], now: nowAt, from, to, locale = "en-GB" }: ClockInput): PlacedClock {
  const now = +nowAt;
  const spans = rows.flatMap((row) => row.spans);
  const moments = [now, ...spans.flatMap((s) => (s.to === undefined ? [+s.from] : [+s.from, +s.to])), ...rows.flatMap((row) => row.beads?.map((b) => +b.at) ?? [])];
  let first = from === undefined ? Math.min(...moments) : +from;
  let last = to === undefined ? Math.max(...moments) : +to;
  // What has no end goes on past now.
  if (to === undefined && spans.some((s) => s.to === undefined && !s.open)) last = Math.max(last, now + (now - first) * 0.08);
  if (last - first < hour) first = last - hour;

  const step = stepsInHours.find((h) => (last - first) / hour / h <= mostTicks) ?? stepsInHours.at(-1)!;
  const start = new Date(first);
  // The start of the day, or of the step when that is shorter.
  const minutes = step >= 24 ? 0 : Math.floor((start.getHours() * 60 + start.getMinutes()) / (step * 60)) * step * 60;
  start.setHours(0, minutes, 0, 0);
  const length = last - +start;
  const x = (at: Moment) => Math.round(Math.min(100, Math.max(0, ((+at - +start) / length) * 100)) * 100) / 100;

  const dayMonth = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  const clock = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const all: { text: string; x: number }[] = [];
  let month = -1;
  for (let i = 0; i < 400; i++) {
    const at = new Date(start);
    if (step >= 24) at.setDate(at.getDate() + (i * step) / 24);
    else at.setMinutes(at.getMinutes() + i * step * 60);
    if (+at > last) break;
    const midnight = at.getHours() === 0 && at.getMinutes() === 0;
    const text = step < 24 && !midnight ? clock.format(at) : step >= 24 && at.getMonth() === month ? String(at.getDate()) : dayMonth.format(at);
    month = at.getMonth();
    all.push({ text, x: x(at) });
  }
  const gap = 14;
  const nowX = x(now);
  const clearOfNow = (tick: { text: string; x: number }, room: number) => (Math.abs(tick.x - nowX) / 100) * room >= (widthOf(tick.text) + widthOf("now")) / 2 + gap;
  // On a narrow clock every second or third one, so that they still stand at equal distances.
  const apart = all.length > 1 ? ((all[1]!.x - all[0]!.x) / 100) * rooms.narrow : rooms.narrow;
  const nth = Math.max(1, Math.ceil((Math.max(0, ...all.map((t) => widthOf(t.text))) + gap) / Math.max(1, apart)));
  const ticks = all.map((tick, i) => ({ ...tick, wide: clearOfNow(tick, rooms.wide), narrow: i % nth === 0 && clearOfNow(tick, rooms.narrow) })).filter((t) => t.wide || t.narrow);

  const [markWide, markNarrow] = [shelf(rooms.wide), shelf(rooms.narrow)];
  const placedMarks = marks
    .filter((m) => +m.at >= +start && +m.at <= last)
    .map((m) => ({ text: m.label, x: x(m.at), wide: markWide(x(m.at), widthOf(m.label) + 20, true), narrow: markNarrow(x(m.at), widthOf(m.label) + 20, true) }))
    .filter((m) => m.wide || m.narrow); // a line alone tells nothing

  return {
    now: nowX,
    ticks,
    marks: placedMarks,
    rows: rows.map((row) => {
      const [wide, narrow] = [shelf(rooms.wide), shelf(rooms.narrow)];
      const round = (n: number) => Math.round(n * 100) / 100;
      return {
        lines: row.spans.flatMap(({ from, to, tone, open = false }) => {
          const [a, b] = [x(from), to === undefined ? (open ? nowX : 100) : x(to)];
          if (b <= a) return [];
          if (open || a >= nowX || b <= nowX) return [{ x: a, width: round(b - a), tone, open, ahead: !open && a >= nowX }];
          return [
            { x: a, width: round(nowX - a), tone, open, ahead: false },
            { x: nowX, width: round(b - nowX), tone, open, ahead: true },
          ];
        }),
        beads: (row.beads ?? []).map((bead) => ({ ...bead, x: x(bead.at) })),
        // The latest matters most, so it takes its room first.
        labels: [...row.spans]
          .reverse()
          .flatMap((span) => {
            if (!span.label) return [];
            const at = x(span.from);
            const byMark = placedMarks.some((m) => (Math.abs(m.x - at) / 100) * rooms.wide < 10);
            const width = widthOf(span.label) + (byMark ? 14 : 0);
            return [{ text: span.label, tone: span.open ? span.tone : ("soft" as const), x: at, byMark, wide: wide(at, width), narrow: narrow(at, width) }];
          })
          .filter((l) => l.wide || l.narrow),
      };
    }),
  };
}
