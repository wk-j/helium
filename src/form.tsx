"use client";
import { type ComponentPropsWithRef, createContext, type CSSProperties, type ReactNode, useContext, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { Attributes } from "./attributes.ts";
import { classes } from "./classes.ts";
import { IconButton } from "./button.tsx";
import { Icon } from "./icon.tsx";

/** What a field tells the control in it. */
interface InField {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}
export const FieldContext = createContext<InField>({});

interface FieldProps extends Attributes {
  label: ReactNode;
  /** What to type, or what it is used for. */
  hint?: ReactNode;
  /** What is wrong with it. */
  error?: ReactNode;
  /** The label stands at the left, as on a page of settings. */
  beside?: boolean;
  children: ReactNode;
}

/** A label with a control, and what is said about it. Input, TextArea, Select and Segments in it need no id. */
export function Field({ label, hint, error, beside, children, ...rest }: FieldProps) {
  const id = useId();
  const about = hint || error ? `${id}-about` : undefined;
  return (
    <div {...rest} className="he-field" data-beside={beside || undefined}>
      <div className="he-field-name">
        <label htmlFor={id}>{label}</label>
        {beside && hint && <small>{hint}</small>}
      </div>
      <div>
        <FieldContext value={{ id, "aria-describedby": about, "aria-invalid": error ? true : undefined }}>{children}</FieldContext>
        {about && (
          <p id={about} className={classes("he-field-about", beside && !error && "he-only-read")} data-error={error ? true : undefined}>
            {error || hint}
          </p>
        )}
      </div>
    </div>
  );
}

/** Fields below each other, or in several columns where there is room. */
export const Fields = ({ columns = 1, children, ...rest }: { columns?: 1 | 2 | 3; children: ReactNode } & Attributes) => (
  <div {...rest} className="he-fields" data-columns={columns}>
    {children}
  </div>
);

export type InputProps = { large?: boolean } & ComponentPropsWithRef<"input">;

export function Input({ large, className, ...rest }: InputProps) {
  return <input {...useContext(FieldContext)} {...rest} className={classes("he-input", className)} data-large={large || undefined} />;
}

/** Grows with what is typed in it. One for code has the font of code. */
export function TextArea({ code, className, ...rest }: { code?: boolean } & ComponentPropsWithRef<"textarea">) {
  return <textarea rows={3} {...useContext(FieldContext)} {...rest} className={classes("he-input", className)} data-code={code || undefined} />;
}

/** One that stands for several, such as "Choose all", can say that only some of them are chosen. */
export function Checkbox({ children, className, some = false, ref, ...rest }: { some?: boolean } & Omit<ComponentPropsWithRef<"input">, "type">) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  // Only script can set it, and the browser takes it away with each press.
  useLayoutEffect(() => {
    input.current!.indeterminate = some;
  });
  return (
    <label className={classes("he-checkbox", className)}>
      <input ref={input} type="checkbox" {...rest} />
      <span>{children}</span>
    </label>
  );
}

interface SwitchProps extends Attributes {
  label: ReactNode;
  /** What it does, below its label. */
  hint?: ReactNode;
  on: boolean;
  onChange: (on: boolean) => unknown;
  /** It cannot be changed now: why, which is said in place of the hint. */
  not?: ReactNode;
  /** It was changed, and nobody has confirmed it yet. Until then it does not change again. */
  busy?: boolean;
}

/**
 * Something that is on or off, and applies as soon as it is pressed. All of its line can be pressed. Use Checkbox for what is
 * only sent with a form, and for choosing several of a list.
 */
export function Switch({ label, hint, on, onChange, not, busy, ...rest }: SwitchProps) {
  const id = useId();
  const about = not || hint;
  return (
    <label {...rest} className="he-switch">
      <span>
        <strong id={id}>{label}</strong>
        {about && <small id={`${id}-about`}>{about}</small>}
      </span>
      <span className="he-switch-track">
        <input
          type="checkbox"
          role="switch"
          aria-labelledby={id}
          aria-describedby={about ? `${id}-about` : undefined}
          aria-busy={busy || undefined}
          checked={on}
          disabled={Boolean(not)}
          onChange={() => {
            if (!busy) onChange(!on);
          }}
        />
        <i>
          <Icon name={busy ? "running" : "pass"} size={12} />
        </i>
      </span>
    </label>
  );
}

interface SliderProps extends Attributes {
  label: string;
  value: number;
  /** Called when a choice is made: when it is let go, or with each press of an arrow key. What was chosen stays shown while a promise that this gives is pending. */
  onChange: (value: number) => unknown;
  /** Called with each value it is moved over, to show what would come of it, and with undefined when that is over. */
  onTry?: (value: number | undefined) => void;
  min?: number;
  max: number;
  step?: number;
  /** What a value is called, such as "High" or "4 hours". */
  says?: (value: number) => string;
  /** Said below each stop, as short as can be. */
  mark?: (value: number) => ReactNode;
  /** At the right, what comes of the value. */
  note?: (value: number) => ReactNode;
  /** What it means to go to the left and to the right, where there are too many steps to mark each. */
  ends?: readonly [left: string, right: string];
  /** What it is used for, or why it cannot be changed now. */
  hint?: ReactNode;
  disabled?: boolean;
}

const mostStops = 11;

/** Chooses one of several steps, where more or less matters and not the exact number. It has its own label, so it needs no Field. */
export function Slider({ label, value, onChange, onTry, min = 0, max, step = 1, says = String, mark, note, ends, hint, disabled, ...rest }: SliderProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [tried, setTried] = useState<number>();
  /** Counts what was done with it, so that an answer to an older choice does not take back a newer one. */
  const latest = useRef(0);
  const shown = tried ?? value;
  const attempt = (next: number | undefined) => {
    setTried(next);
    onTry?.(next);
  };
  // React's onChange is the input event of the browser. That a choice was made is told by its change event, which React does not offer.
  useEffect(() => {
    const element = input.current!;
    const choose = async () => {
      const mine = ++latest.current;
      try {
        await onChange(Number(element.value));
      } finally {
        if (mine === latest.current) attempt(undefined);
      }
    };
    element.addEventListener("change", choose);
    return () => element.removeEventListener("change", choose);
  });
  const hold = () => {
    const over = new AbortController();
    const release = () => {
      over.abort();
      // Back where it began nothing was chosen, and no change event comes.
      if (Number(input.current?.value) === value) attempt(undefined);
    };
    for (const type of ["pointerup", "pointercancel"]) addEventListener(type, release, { signal: over.signal });
  };
  const at = (of: number) => ({ "--he-at": (of - min) / (max - min) }) as CSSProperties;
  const stops = Math.floor((max - min) / step) + 1;
  return (
    <div {...rest} className="he-slider" style={at(shown)}>
      <div className="he-slider-name">
        <label htmlFor={id}>{label}</label>
        <span>{says(shown)}</span>
        {note && <small>{note(shown)}</small>}
      </div>
      <input
        ref={input}
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={shown}
        disabled={disabled}
        aria-valuetext={says(shown)}
        aria-describedby={hint ? `${id}-about` : undefined}
        onPointerDown={hold}
        onChange={(event) => {
          latest.current++;
          attempt(Number(event.target.value));
        }}
      />
      {stops <= mostStops && (
        <div className="he-slider-stops" data-marked={mark !== undefined || undefined} aria-hidden="true">
          {Array.from({ length: stops }, (_, i) => min + i * step).map((stop) => (
            <span key={stop} style={at(stop)} data-on={stop === shown || undefined}>
              {mark?.(stop)}
            </span>
          ))}
        </div>
      )}
      {ends && (
        <div className="he-slider-ends">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      )}
      {hint && (
        <p id={`${id}-about`} className="he-field-about">
          {hint}
        </p>
      )}
    </div>
  );
}

interface SearchFieldProps extends Attributes {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  /** / goes to it from anywhere on the page. */
  slash?: boolean;
  /** For one that is there only while one searches: it takes the focus when it appears, and Escape or its button call this. */
  onClose?: () => void;
}

/** Narrows down a list as one types. */
export function SearchField({ label, placeholder = label, value, onChange, slash, onClose, ...rest }: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const closes = onClose !== undefined;
  useEffect(() => {
    if (closes) input.current?.focus();
  }, [closes]);
  useEffect(() => {
    if (!slash) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      const at = event.target as HTMLElement;
      if (event.key !== "/" || event.metaKey || event.ctrlKey || at.isContentEditable || at.matches("input, textarea, select")) return;
      event.preventDefault();
      input.current?.focus();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [slash]);
  return (
    <label {...rest} className="he-search" title={slash ? "Press / to search" : undefined} data-closes={closes || undefined}>
      <Icon name="search" />
      <input
        ref={input}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (!onClose || event.key !== "Escape" || event.nativeEvent.isComposing) return;
          event.preventDefault(); // what it is in stays
          onClose();
        }}
      />
      {onClose && <IconButton icon="fail" label="Stop searching" onClick={onClose} />}
    </label>
  );
}
