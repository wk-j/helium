"use client";
import { type ComponentPropsWithRef, type MouseEvent, type ReactNode, useContext, useId } from "react";
import type { Attributes } from "./attributes.ts";
import { classes } from "./classes.ts";
import { FieldContext } from "./form.tsx";
import { Icon, type IconName, type IconPath } from "./icon.tsx";
import { Link } from "./link.tsx";
import type { Tone } from "./tone.ts";

interface ButtonLook {
  /** `main` is for the one thing that a form or dialog is there for, `danger` for what cannot be undone. */
  kind?: "plain" | "main" | "danger";
  /** Gives the words the colour of what the button records, such as Pass and Fail. */
  tone?: Tone;
  icon?: IconName | IconPath;
  large?: boolean;
  children?: ReactNode;
}

const look = ({ kind = "plain", tone, large }: ButtonLook, className?: string) => ({
  className: classes("he-button", className),
  "data-kind": kind === "plain" ? undefined : kind,
  "data-tone": tone,
  "data-large": large || undefined,
});

export type ButtonProps = ButtonLook & {
  pressed?: boolean;
  /** What it began is still under way. Pressing it does nothing, and neither does the Enter key in its form, but it keeps the focus. */
  busy?: boolean;
} & Omit<ComponentPropsWithRef<"button">, "aria-pressed" | "aria-busy">;

const ignore = (event: MouseEvent) => event.preventDefault();

/** A button. One with `pressed` stays down until it is pressed again. */
export function Button({ kind, tone, icon, large, pressed, busy, className, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button {...rest} {...(busy && { "aria-busy": true, "aria-disabled": true, onClick: ignore })} type={type} aria-pressed={pressed} {...look({ kind, tone, large }, className)}>
      {busy ? <Icon name="running" /> : icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

/** A link that looks like a button. */
export function ButtonLink({ to, kind, tone, icon, large, children, title, ...rest }: ButtonLook & { to: string; title?: string } & Attributes) {
  return (
    <Link {...rest} to={to} title={title} {...look({ kind, tone, large })}>
      {icon && <Icon name={icon} />}
      {children}
    </Link>
  );
}

type Rest = Omit<ComponentPropsWithRef<"button">, "children" | "type">;

/** A button that shows only an icon. Its label is for screen readers and, unless there is another title, for a pointer resting on it. */
export function IconButton({ icon, label, size = 14, className, ...rest }: { icon: IconName | IconPath; label: string; size?: number } & Rest) {
  return (
    <button type="button" aria-label={label} title={label} {...rest} className={classes("he-icon-button", className)}>
      <Icon name={icon} size={size} />
    </button>
  );
}

/** The large round button: the main thing to do on a page. There is one of it, and the lines of the page lead there. */
export function Press({ icon, label, ...rest }: { icon: IconName | IconPath; label: string } & Rest) {
  return (
    <button type="button" aria-label={label} title={label} {...rest} className={classes("he-press", rest.className)}>
      <Icon name={icon} size={32} />
    </button>
  );
}

/** What stands in the place of the large button when there is nothing to press: all is well, or it waits for somebody. */
export const PressMark = ({ icon = "pass", tone = "pass", ...rest }: { icon?: IconName | IconPath; tone?: Tone } & Attributes) => (
  <span {...rest} className="he-press" data-tone={tone}>
    <Icon name={icon} size={36} />
  </span>
);

/** Where an arrow of a Pager leads, or what it does. */
export interface Way {
  label?: string;
  to?: string;
  onClick?: () => void;
}

const Turn = ({ way, label }: { way?: Way; label: string }) => {
  const says = way?.label ?? label;
  // At the end it is not disabled, which would take the focus away from who is going through by keyboard.
  if (way?.to === undefined) return <IconButton icon="chevron" label={says} onClick={way?.onClick} aria-disabled={!way?.onClick || undefined} />;
  return (
    <Link to={way.to} className="he-icon-button" aria-label={says} title={says} onClick={way.onClick}>
      <Icon name="chevron" />
    </Link>
  );
};

interface PagerProps extends Attributes {
  /** What it goes through, for screen readers. */
  label: string;
  /** Without it, or with a label alone, there is nothing before. */
  previous?: Way;
  next?: Way;
  /** Where one is: "2 of 5", or the days of a week. It is read out when it changes. */
  children: ReactNode;
}

/** Goes through things one by one, such as failures, runs or weeks. */
export const Pager = ({ label, previous, next, children, ...rest }: PagerProps) => (
  <div {...rest} className="he-pager" role="group" aria-label={label}>
    <Turn way={previous} label="Previous" />
    <strong aria-live="polite">{children}</strong>
    <Turn way={next} label="Next" />
  </div>
);

/** Buttons beside each other. */
export const Actions = ({ children, ...rest }: { children: ReactNode } & Attributes) => (
  <div {...rest} className="he-actions">
    {children}
  </div>
);

export interface Choice<T extends string> {
  value: T;
  label: ReactNode;
  /** How many there are of it. A choice of none is dimmed, but can be chosen. */
  count?: number;
  disabled?: boolean;
}

interface SegmentsProps<T extends string> extends Attributes {
  label: string;
  value: T;
  onChange: (value: T) => void;
  choices: readonly Choice<T>[];
  /** Takes the whole width, in equal parts. */
  wide?: boolean;
}

/** A few choices beside each other, of which one applies. They are radio buttons, so the arrow keys go through them. */
export function Segments<T extends string>({ label, value, onChange, choices, wide, ...rest }: SegmentsProps<T>) {
  const name = useId();
  return (
    <div {...useContext(FieldContext)} {...rest} className="he-segments" role="radiogroup" aria-label={label} data-wide={wide || undefined}>
      {choices.map((choice) => (
        <label key={choice.value} data-none={choice.count === 0 || undefined}>
          <input type="radio" name={name} value={choice.value} checked={choice.value === value} disabled={choice.disabled} onChange={() => onChange(choice.value)} />
          <span>
            {choice.label}
            {choice.count !== undefined && ` ${choice.count}`}
          </span>
        </label>
      ))}
    </div>
  );
}
