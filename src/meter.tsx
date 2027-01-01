import type { Attributes } from "./attributes.ts";
import type { Hue } from "./hue.ts";
import type { Tone } from "./tone.ts";

/** A small square before a name: the hue of what it names, or what a colour in a chart says. */
export const Swatch = ({ hue, tone, ...rest }: { hue?: Hue; tone?: Tone } & Attributes) => <i {...rest} className="he-swatch" data-hue={hue} data-tone={tone} aria-hidden="true" />;

/** One of the things that an amount is made of. */
export interface Portion {
  value: number;
  label: string;
  tone?: Tone;
  hue?: Hue;
  /** Hatched: it does not count, or is not there yet. */
  open?: boolean;
}

export interface MeterMark {
  at: number;
  /** What is there. It is said to a pointer that rests on it, and to screen readers. */
  label: string;
  /** The one that matters, longer than the others. */
  current?: boolean;
}

interface MeterProps extends Attributes {
  /** What it measures, for screen readers. */
  label: string;
  /** How much there is, or what that is made of. Then each has its words below it. */
  of: number | readonly Portion[];
  /** How much there is room for. Where there is more, a line across shows how far that went. */
  max?: number;
  unit?: string;
  /** The colour of a single amount. */
  tone?: Tone;
  hue?: Hue;
  marks?: readonly MeterMark[];
}

/** How much there is of what there is room for, as a line. The number itself stands beside it, in words. */
export function Meter({ label, of, max = 100, unit = "", tone, hue, marks, ...rest }: MeterProps) {
  const isSingle = typeof of === "number";
  const sum = isSingle ? of : of.reduce((all, { value }) => all + value, 0);
  const end = Math.max(max, sum) || 1;
  const share = (value: number) => `${(value / end) * 100}%`;
  const across = (
    <>
      {sum > max && <i className="he-meter-limit" style={{ left: share(max) }} aria-hidden="true" />}
      {marks?.map(({ at, label: says, current }, i) => (
        <i key={i} className="he-meter-mark" style={{ left: share(Math.min(at, end)) }} data-current={current || undefined} title={says} role="img" aria-label={says} />
      ))}
    </>
  );
  if (isSingle)
    return (
      <div {...rest} className="he-meter" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={end} aria-valuenow={of} aria-valuetext={`${of}${unit} of ${max}${unit}`}>
        <i className="he-portion" style={{ width: share(of) }} data-tone={tone} data-hue={hue} />
        {across}
      </div>
    );
  return (
    <div {...rest} className="he-meter" role="group" aria-label={label}>
      <ul>
        {of.map((portion, i) => (
          <li key={i} style={{ width: share(portion.value) }} title={`${portion.label} ${portion.value}${unit}`}>
            <i className="he-portion" data-tone={portion.tone} data-hue={portion.hue} data-open={portion.open || undefined} />
            {/* The number first, as in a small part there is no room for more. */}
            <span>
              <strong>
                {portion.value}
                {unit}
              </strong>{" "}
              {portion.label}
            </span>
          </li>
        ))}
      </ul>
      {across}
    </div>
  );
}
