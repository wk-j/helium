import type { CSSProperties, ReactNode } from "react";
import type { Attributes } from "./attributes.ts";
import { Face } from "./face.tsx";
import { Link } from "./link.tsx";
import { type ClockBead, type ClockMark, type ClockSpan, type Moment, placeClock } from "./place.ts";
import type { Tone } from "./tone.ts";

export interface ClockRow {
  key: string;
  name: string;
  note?: ReactNode;
  /** Makes the name a link. */
  to?: string;
  /** What gives it its creature, when that is not its name; false for none. */
  face?: string | false;
  tone: Tone;
  spans: readonly ClockSpan[];
  beads?: readonly ClockBead[];
  /** At the right of its line, such as Faces. */
  beside?: ReactNode;
  /** How it is now, and a note on that. */
  state: ReactNode;
  stateNote?: ReactNode;
  /** Something has to be done: a line leads from it to the button in the foot. */
  open?: boolean;
}

interface ClockProps extends Attributes {
  label: string;
  rows: readonly ClockRow[];
  marks?: readonly ClockMark[];
  now: Moment;
  from?: Moment;
  to?: Moment;
  locale?: string;
  nowLabel?: string;
  /** Rows that are only as high as two lines of text. */
  dense?: boolean;
  /** Between the rows and the foot. The lines to the button pass at the right of it. */
  children?: ReactNode;
  /** HandOver, or what stands in its place. */
  foot?: ReactNode;
}

const shown = ({ wide, narrow }: { wide: boolean; narrow: boolean }) => (wide && narrow ? undefined : wide ? "wide" : "narrow");

/** Things on one scale of time: since when each holds, until when, and what is open. What is open leads to the button. */
export function Clock({ label, rows, marks, now, from, to, locale, nowLabel = "now", dense, children, foot, ...rest }: ClockProps) {
  const placed = placeClock({ rows, marks, now, from, to, locale });
  return (
    <div {...rest} className="he-clock">
      <div className="he-clock-body" data-dense={dense || undefined} data-marks={placed.marks.length > 0 || undefined} data-foot={foot !== undefined || undefined}>
        <div className="he-clock-grid">
          <div className="he-clock-scale" aria-hidden="true">
            <div>
              {placed.ticks.map((tick) => (
                <span key={tick.x} className="he-tick" data-on={shown(tick)} style={{ left: `${tick.x}%` }}>
                  {tick.text}
                </span>
              ))}
              <span className="he-tick" data-now style={{ left: `${placed.now}%` }}>
                {nowLabel}
              </span>
              {placed.marks.map((mark) => (
                <span key={mark.x} className="he-mark" style={{ left: `${mark.x}%` }}>
                  <span data-on={shown(mark)}>{mark.text}</span>
                </span>
              ))}
            </div>
          </div>
          <ol className="he-clock-rows" aria-label={label}>
            {rows.map((row, i) => {
              const { lines, beads, labels } = placed.rows[i]!;
              const name = <strong>{row.name}</strong>;
              return (
                <li key={row.key} className="he-clock-row" data-tone={row.tone} data-faceless={row.face === false || undefined}>
                  {row.face !== false && <Face name={row.face ?? row.name} tone={row.tone} size={dense ? 32 : 40} ringed />}
                  <div className="he-clock-name">
                    {row.to === undefined ? name : <Link to={row.to}>{name}</Link>}
                    {row.note && <span>{row.note}</span>}
                  </div>
                  <div className="he-clock-track">
                    <div>
                      {lines.map((line) => (
                        <span key={`${line.x} ${line.ahead}`} className="he-span" data-tone={line.tone} data-open={line.open || undefined} data-ahead={line.ahead || undefined} style={{ left: `${line.x}%`, width: `${line.width}%` }} />
                      ))}
                      {beads.map(({ x, tone, label, title, to }, n) => {
                        const common = { className: "he-clock-bead", "data-tone": tone, "data-labelled": label !== undefined || undefined, style: { left: `${x}%` }, title, children: label };
                        return to === undefined ? <span key={n} {...common} /> : <Link key={n} to={to} {...common} aria-label={title} />;
                      })}
                      {labels.map((said) => (
                        <span key={said.x} className="he-under" data-on={shown(said)} style={{ "--he-at": `${said.x}%` } as CSSProperties}>
                          <span data-tone={said.tone} data-by-mark={said.byMark || undefined}>
                            {said.text}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="he-clock-beside">{row.beside}</div>
                  <div className="he-clock-end">
                    <p>
                      <strong>{row.state}</strong>
                      {row.stateNote && <span>{row.stateNote}</span>}
                    </p>
                    {row.open && foot !== undefined && <i aria-hidden="true" />}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        {foot !== undefined && rows.map((row, i) => row.open && <span key={row.key} className="he-rail" data-tone={row.tone} style={{ "--he-i": i } as CSSProperties} />)}
        {children && <div className="he-clock-more">{children}</div>}
        {foot !== undefined && (
          <>
            <div className="he-room" />
            <footer className="he-clock-foot">{foot}</footer>
          </>
        )}
      </div>
    </div>
  );
}
