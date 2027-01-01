import type { ReactNode } from "react";
import type { Attributes } from "./attributes.ts";
import { Link } from "./link.tsx";
import type { Tone } from "./tone.ts";

/** Lines between the things in the element it is in, which has to be positioned. Draw them with Thread and Beads, in its pixels. */
export const Threads = ({ children, ...rest }: { children: ReactNode } & Attributes) => (
  <svg {...rest} className="he-threads" aria-hidden="true">
    {children}
  </svg>
);

/** A line, in the colour of what it leads from. With a halo it passes over what it crosses; a dotted one says that nothing is there. */
export const Thread = ({ d, tone, halo, dotted, ...rest }: { d: string; tone?: Tone; halo?: boolean; dotted?: boolean } & Attributes) => (
  <>
    {halo && <path className="he-halo" d={d} />}
    <path {...rest} className="he-thread" data-tone={tone} data-dotted={dotted || undefined} d={d} />
  </>
);

/** Beads on a line, one for each try. */
export const Beads = ({ x, y, count, gap = 14, r = 4.5, tone }: { x: number; y: number; count: number; gap?: number; r?: number; tone?: Tone }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <circle key={i} className="he-bead" data-tone={tone} cx={x + i * gap} cy={y} r={r} />
    ))}
  </>
);

/** The path from x to the right at height y, and then down at rail to end. Lines that lead to one button share a rail. */
export function toRail(x: number, y: number, rail: number, end: number, curve = 22) {
  const turn = Math.min(curve, Math.max(2, rail - x));
  return `M${x} ${y}H${rail - turn}Q${rail} ${y} ${rail} ${y + turn}V${Math.max(y + turn, end)}`;
}

/** A line wound up: the more it stands for, the longer it is. */
export function Coil({ of, ...rest }: { of: number } & Attributes) {
  const turns = 2 + Math.round(Math.log10(Math.max(1, of)) * 1.7);
  const height = turns * 5.5 + 13;
  return (
    <svg {...rest} className="he-coil" width="22" height={height} aria-hidden="true">
      <rect width="22" height={height} rx="11" />
      {Array.from({ length: turns }, (_, i) => (
        <path key={i} d={`M4 ${i * 5.5 + 10.5}q7-3 14 0`} />
      ))}
    </svg>
  );
}

/** What happened to one thing, from first to last. */
export const Steps = ({ children, ...rest }: { children: ReactNode } & Attributes) => (
  <ol {...rest} className="he-steps">
    {children}
  </ol>
);

/** One of Steps. Its line goes on to the next, in its colour: what it became, it stayed until then. */
export const Step = ({ tone, title, note, children, ...rest }: { tone: Tone; title: ReactNode; note?: ReactNode; children?: ReactNode } & Attributes) => (
  <li {...rest} data-tone={tone}>
    <p className="he-step-line">
      <strong>{title}</strong>
      {note && <span>{note}</span>}
    </p>
    {children}
  </li>
);

export interface Side {
  tone: Tone;
  label: string;
}

/** What something was before and what it is now. Without one of them, it is new or gone. */
export const Change = ({ before, after, ...rest }: { before?: Side; after?: Side } & Attributes) => (
  <span {...rest} className="he-change" data-tone={after?.tone ?? before?.tone}>
    {before ? <strong data-tone={before.tone}>{before.label}</strong> : <span className="he-only-read">new:</span>}
    <span className="he-change-line" data-part={!before ? "new" : !after ? "gone" : undefined} aria-hidden="true">
      {before && <i data-tone={before.tone} />}
      {after && <i data-tone={after.tone} />}
    </span>
    {after ? <strong data-tone={after.tone}>{after.label}</strong> : <span className="he-only-read">, gone now</span>}
  </span>
);

export interface Past {
  key: string;
  tone: Tone;
  /** What it was, and when. */
  title: string;
  to?: string;
}

/** How something was each time, from first to last. The last one is larger. */
export const History = ({ label, of, ...rest }: { label: string; of: readonly Past[] } & Attributes) => (
  <ol {...rest} className="he-history" aria-label={label}>
    {of.map(({ key, tone, title, to }) => (
      <li key={key} data-tone={tone}>
        {to === undefined ? <span title={title} /> : <Link to={to} title={title} />}
        <span className="he-only-read">{title}</span>
      </li>
    ))}
  </ol>
);

const heights: Record<Tone, number> = { soft: 1, pass: 6, running: 6, quiet: 10, blocked: 10, fail: 14 };

/** Results over time, small enough for a row. Worse is taller, so that colour is not the only sign. */
export const TrendBars = ({ of, ...rest }: { of: readonly Tone[] } & Attributes) => (
  <svg {...rest} className="he-trend-bars" width={of.length * 4} height="14" aria-hidden="true">
    {of.map((tone, i) => (
      <rect key={i} data-tone={tone} x={i * 4} y={14 - heights[tone]} width="2.6" height={heights[tone]} rx={Math.min(1.3, heights[tone] / 2)} />
    ))}
  </svg>
);
