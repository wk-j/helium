import type { CSSProperties, ReactNode } from "react";
import type { Attributes } from "./attributes.ts";
import type { Hue } from "./hue.ts";
import { Link } from "./link.tsx";
import type { Portion } from "./meter.tsx";
import type { Tone } from "./tone.ts";

export interface ChartPoint {
  key: string;
  /** Without one, the line has a gap there. */
  value?: number;
  tone: Tone;
  label: string;
  note?: string;
  title?: string;
  to?: string;
  /** Below its name, such as Faces. */
  below?: ReactNode;
}

interface LineChartProps extends Attributes {
  label: string;
  points: readonly ChartPoint[];
  /** The value of the line at the top. */
  max?: number;
  unit?: string;
}

/** A value over time. Each part of the line has the colour of what it leads to. Where not all fit it scrolls, from the latest back. */
export function LineChart({ label, points, max = 100, unit = "%", ...rest }: LineChartProps) {
  const top = (value: number) => 100 - (Math.min(max, Math.max(0, value)) / max) * 100;
  const dense = points.length > 20;
  // The words keep clear of the line: below a point that is lower than those beside it.
  const isLow = (i: number) => {
    const near = [points[i - 1]?.value, points[i + 1]?.value].filter((v) => v !== undefined);
    return near.length > 0 && points[i]!.value! < near.reduce((a, b) => a + b, 0) / near.length;
  };
  // Of many, every few have a name, counted from the last.
  const every = dense ? Math.ceil(points.length / 12) : 1;
  return (
    <div {...rest} className="he-chart">
      <div className="he-chart-scale" aria-hidden="true">
        {[max, max / 2, 0].map((value) => (
          <span key={value}>
            {value}
            {unit}
          </span>
        ))}
      </div>
      <div className="he-chart-scroll">
        <ol aria-label={label} style={{ "--he-count": points.length } as CSSProperties} data-dense={dense || undefined}>
          <li className="he-chart-lines" aria-hidden="true">
            <svg viewBox={`0 0 ${points.length} 100`} preserveAspectRatio="none">
              {points.map((point, i) => {
                const before = points[i - 1]?.value;
                return before !== undefined && point.value !== undefined && <path key={point.key} data-tone={point.tone} d={`M${i - 0.5} ${top(before)}L${i + 0.5} ${top(point.value)}`} />;
              })}
            </svg>
          </li>
          {points.map((point, i) => {
            const inside = (
              <>
                <span className="he-chart-plot">
                  {point.value !== undefined && (
                    <>
                      <i style={{ top: `${top(point.value)}%` }} />
                      <b style={{ top: `${top(point.value)}%` }} data-low={isLow(i) || undefined} data-last={i === points.length - 1 || undefined}>
                        {point.value}
                      </b>
                    </>
                  )}
                </span>
                <strong>{point.label}</strong>
                {point.note && <span className="he-chart-note">{point.note}</span>}
              </>
            );
            return (
              <li key={point.key} className="he-chart-point" data-tone={point.tone} data-unnamed={(points.length - 1 - i) % every !== 0 || undefined}>
                {point.to === undefined ? (
                  <span className="he-chart-link" title={point.title}>
                    {inside}
                  </span>
                ) : (
                  <Link className="he-chart-link" to={point.to} title={point.title}>
                    {inside}
                  </Link>
                )}
                {point.below}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export interface ChartColumn extends Attributes {
  key: string;
  /** How many, or what that is made of, from the bottom up. */
  of: number | readonly Portion[];
  label: string;
  note?: string;
  /** In full, what the column says. By itself it names what it is made of. */
  title?: string;
  to?: string;
  /** The colour of a single number. */
  tone?: Tone;
  hue?: Hue;
}

interface ColumnChartProps extends Attributes {
  label: string;
  columns: readonly ChartColumn[];
  /** How many the highest could be. By itself the chart is as high as its highest column. */
  max?: number;
  unit?: string;
}

/** How many there were each time, such as in each week. Where not all fit it scrolls, from the latest back. For a share that went up and down, use LineChart. */
export function ColumnChart({ label, columns, max = 0, unit = "", ...rest }: ColumnChartProps) {
  const made = columns.map(({ of, tone, hue }): readonly Portion[] => (typeof of === "number" ? [{ value: of, label: "", tone, hue }] : of));
  const sums = made.map((portions) => portions.reduce((all, { value }) => all + value, 0));
  const top = Math.max(max, ...sums) || 1;
  return (
    <div {...rest} className="he-columns">
      <ol aria-label={label}>
        {columns.map(({ key, of: _of, label: name, note, title, to, tone: _tone, hue: _hue, ...own }, i) => {
          const portions = made[i]!.filter(({ value }) => value > 0);
          const says =
            title ??
            portions
              .filter((portion) => portion.label)
              .map((portion) => `${portion.label} ${portion.value}${unit}`)
              .join(", ");
          const common = {
            className: "he-column",
            title: says || undefined,
            children: (
              <>
                <span className="he-column-plot">
                  <b>
                    {Math.round(sums[i]! * 100) / 100}
                    {unit}
                  </b>
                  {portions.toReversed().map((portion, n) => (
                    <i key={n} className="he-portion" style={{ "--he-share": portion.value / top } as CSSProperties} data-tone={portion.tone} data-hue={portion.hue} data-open={portion.open || undefined} />
                  ))}
                </span>
                <strong>{name}</strong>
                {note && <span className="he-chart-note">{note}</span>}
                {says && <span className="he-only-read">{says}</span>}
              </>
            ),
          };
          return (
            <li key={key} {...own}>
              {to === undefined ? <span {...common} /> : <Link {...common} to={to} />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** How a number went, small enough for a cell of a table. One that never changed is a grey line. */
export function Sparkline({ values, ...rest }: { values: readonly number[] } & Attributes) {
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const flat = low === high;
  const y = (value: number) => (flat ? 50 : 90 - ((value - low) / (high - low)) * 80);
  const last = values.at(-1);
  if (last === undefined) return null;
  return (
    <span {...rest} className="he-sparkline" data-flat={flat || undefined} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline points={values.length === 1 ? "0,50 100,50" : values.map((value, i) => `${(i / (values.length - 1)) * 100},${y(value)}`).join(" ")} />
      </svg>
      {!flat && <i style={{ top: `${y(last)}%` }} />}
    </span>
  );
}
