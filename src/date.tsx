"use client";
import { type Key, type KeyboardEvent, useRef, useState } from "react";
import type { Attributes } from "./attributes.ts";
import { Field, Input } from "./form.tsx";
import type { Hue } from "./hue.ts";
import { Swatch } from "./meter.tsx";
import { Menu, MenuItem } from "./overlay.tsx";
import { Said } from "./text.tsx";
import type { Tone } from "./tone.ts";

/** Something else that is on a day, as a small mark below it. */
export interface DayMark {
  key: Key;
  title: string;
  hue?: Hue;
  tone?: Tone;
}

interface DaysProps {
  label: string;
  /** A day as "2027-01-30", or "" for none. */
  value: string;
  /** What day it is, when that is not what the clock of the device says. */
  today?: string;
  /** How many days from today on can be pressed. Rows are weeks. */
  days?: number;
  /** What else is on a day. */
  marks?: (day: string) => readonly DayMark[];
  /** The first and the last day that can be chosen. */
  min?: string;
  max?: string;
  /** What no date is called. */
  none?: string;
  /** There has to be one, so none cannot be chosen. */
  required?: boolean;
  /** Said before the field for any other day. */
  another?: string;
  locale?: string;
}

interface DatePickerProps extends DaysProps, Attributes {
  onChange: (value: string) => void;
  /** When the date says something, such as that it has passed. */
  tone?: Tone;
  align?: "start" | "end";
}

const dayLength = 86_400_000;
// Days are counted in UTC, which has no summer time, so that each is as long as the others.
const timeOf = (day: string) => Date.parse(`${day}T00:00:00Z`);

/** The day that the clock of the device shows. */
function todayHere() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

function Days({ label, value, onPick, today = todayHere(), days = 14, marks, min = "1900-01-01", max, none, required, another = "Another date", locale }: DaysProps & { onPick: (value: string) => void }) {
  const [typed, setTyped] = useState(value);
  /** A date that is typed is not done after its first digit, unlike one that was pressed in the calendar of the browser. */
  const typing = useRef(false);
  const format = (options: Intl.DateTimeFormatOptions) => {
    const { format } = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
    return (day: string) => format(timeOf(day));
  };
  const [weekday, number, withMonth, inFull] = [format({ weekday: "short" }), format({ day: "numeric" }), format({ day: "numeric", month: "short" }), format({ weekday: "long", day: "numeric", month: "long" })];
  const shown = Array.from({ length: days }, (_, i) => new Date(timeOf(today) + i * dayLength).toISOString().slice(0, 10));
  const canBe = (day: string) => day >= min && (max === undefined || day <= max);
  // Who types 27 for the year means another one, which min finds out.
  const take = (day: string) => {
    if (day && canBe(day)) onPick(day);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    const all = [...event.currentTarget.querySelectorAll<HTMLElement>(".he-day")];
    const at = all.indexOf(event.target as HTMLElement);
    // Below the last week the menu goes on to none, and from there this goes back. The field keeps its keys.
    const next = at >= 0 ? step && all[at + step] : event.key === "ArrowUp" && (event.target as Element).matches(".he-menu-item") && all.at(-7);
    if (!next) return;
    event.preventDefault();
    next.focus();
  };
  return (
    <div onKeyDown={onKeyDown}>
      <div className="he-days" role="group" aria-label={label}>
        {shown.map((day, i) => {
          const on = marks?.(day) ?? [];
          const names = on.map(({ title }) => title);
          return (
            <button
              key={day}
              type="button"
              className="he-day"
              data-day={day}
              data-weekend={new Date(timeOf(day)).getUTCDay() % 6 === 0 || undefined}
              aria-pressed={day === value}
              aria-label={[inFull(day), ...names].join(", ")}
              title={names.join("\n") || undefined}
              disabled={!canBe(day)}
              onClick={() => onPick(day)}
            >
              <span>{i === 0 ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(0, "day") : weekday(day)}</span>
              <strong>{day.endsWith("-01") ? withMonth(day) : number(day)}</strong>
              {on.length > 0 && (
                <span className="he-day-marks">
                  {on.slice(0, 4).map(({ key, hue, tone }) => (
                    <Swatch key={key} hue={hue} tone={tone} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <Field label={another}>
        <Input
          type="date"
          min={min}
          max={max}
          value={typed}
          onPointerDown={() => {
            typing.current = false;
          }}
          onKeyDown={(event) => {
            typing.current = event.key !== "Escape"; // which closes the menu, and takes nothing
            if (event.key !== "Enter") return;
            event.preventDefault(); // of the form it may be in
            take(event.currentTarget.value);
          }}
          onChange={(event) => {
            setTyped(event.target.value);
            if (!typing.current) take(event.target.value);
          }}
          onBlur={(event) => {
            if (typing.current && typed !== value) take(event.target.value);
          }}
        />
      </Field>
      {!required && (
        <MenuItem current={value === ""} onClick={() => onPick("")}>
          {none}
        </MenuItem>
      )}
    </div>
  );
}

/** Chooses a day, mostly one of the next: these are there to be pressed, and a field takes any other. */
export function DatePicker({ label, value, onChange, today = todayHere(), none = "No date", locale = "en-GB", tone, align = "start", days, marks, min, max, required, another, ...rest }: DatePickerProps) {
  const says = value
    ? new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", year: value.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric", timeZone: "UTC" }).format(timeOf(value))
    : none;
  return (
    <Menu
      {...rest}
      label={label}
      align={align}
      width={356}
      button={
        <>
          <span className="he-picker-label">{label}</span> {tone ? <Said tone={tone}>{says}</Said> : says}
        </>
      }
    >
      {(close) => (
        <Days
          {...{ label, value, today, days, marks, min, max, none, required, another, locale }}
          onPick={(next) => {
            close();
            if (next !== value) onChange(next);
          }}
        />
      )}
    </Menu>
  );
}
