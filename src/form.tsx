"use client";
import { createContext, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, useContext, useEffect, useId, useRef } from "react";
import { classes } from "./classes.ts";
import { Icon } from "./icon.tsx";

/** What a field tells the control in it. */
interface InField {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}
const FieldContext = createContext<InField>({});

interface FieldProps {
  label: ReactNode;
  /** What to type, or what it is used for. */
  hint?: ReactNode;
  /** What is wrong with it. */
  error?: ReactNode;
  /** The label stands at the left, as on a page of settings. */
  beside?: boolean;
  children: ReactNode;
}

/** A label with a control, and what is said about it. Input, TextArea and Select in it need no id. */
export function Field({ label, hint, error, beside, children }: FieldProps) {
  const id = useId();
  const about = hint || error ? `${id}-about` : undefined;
  return (
    <div className="he-field" data-beside={beside || undefined}>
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
export const Fields = ({ columns = 1, children }: { columns?: 1 | 2 | 3; children: ReactNode }) => (
  <div className="he-fields" data-columns={columns}>
    {children}
  </div>
);

export type InputProps = { large?: boolean } & InputHTMLAttributes<HTMLInputElement>;

export function Input({ large, className, ...rest }: InputProps) {
  return <input {...useContext(FieldContext)} {...rest} className={classes("he-input", className)} data-large={large || undefined} />;
}

/** Grows with what is typed in it. One for code has the font of code. */
export function TextArea({ code, className, ...rest }: { code?: boolean } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...useContext(FieldContext)} {...rest} className={classes("he-input", className)} data-code={code || undefined} />;
}

export function Select({ large, className, children, ...rest }: { large?: boolean } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="he-select">
      <select {...useContext(FieldContext)} {...rest} className={classes("he-input", className)} data-large={large || undefined}>
        {children}
      </select>
      <Icon name="chevron" />
    </span>
  );
}

export function Checkbox({ children, className, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <label className={classes("he-checkbox", className)}>
      <input type="checkbox" {...rest} />
      <span>{children}</span>
    </label>
  );
}

interface SearchFieldProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  /** / goes to it from anywhere on the page. */
  slash?: boolean;
}

/** Narrows down a list as one types. */
export function SearchField({ label, placeholder = label, value, onChange, slash }: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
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
    <label className="he-search" title={slash ? "Press / to search" : undefined}>
      <Icon name="search" />
      <input ref={input} type="search" aria-label={label} placeholder={placeholder} autoComplete="off" value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
