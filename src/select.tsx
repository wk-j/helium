"use client";
import { type ComponentPropsWithRef, type CSSProperties, type KeyboardEvent, type ReactNode, useContext, useId, useRef, useState } from "react";
import type { Attributes } from "./attributes.ts";
import { Button, IconButton } from "./button.tsx";
import { classes } from "./classes.ts";
import { FieldContext, SearchField } from "./form.tsx";
import type { Hue } from "./hue.ts";
import { Icon } from "./icon.tsx";
import { Swatch } from "./meter.tsx";
import { Opened } from "./overlay.tsx";
import { Highlight } from "./search.tsx";
import type { Tone } from "./tone.ts";

export interface Option<T extends string = string> extends Attributes {
  value: T;
  /** At the left: a Face, or an Avatar. */
  face?: ReactNode;
  /** In place of a face a Swatch, for what has a hue, such as a project. */
  hue?: Hue;
  name: string;
  /** Below the name. */
  sub?: string;
  /** How full it is, from 0 to 1, such as the week of a person. Only a line shows it, so that sub or side has to say it, too. */
  full?: number;
  /** At the right, in the colour of the tone. */
  side?: ReactNode;
  tone?: Tone;
}

interface ChoicesProps<T extends string> {
  /** What is chosen with it. */
  label: string;
  value?: T;
  onChange: (value: T) => void;
  options: readonly Option<T>[];
  /** What the field asks for that comes with many options. */
  filter?: string;
  /** Said when no option has what was typed. */
  none?: ReactNode;
}

/** From this many on there is a field to type in. */
const many = 8;
/** What is typed within this many milliseconds belongs together. */
const pause = 800;

const Sign = ({ of }: { of: Option }) => (of.face !== undefined ? <span className="he-option-face">{of.face}</span> : of.hue !== undefined ? <Swatch hue={of.hue} /> : null);

const Side = ({ of: { side, tone = "soft" } }: { of: Option }) =>
  side !== undefined && (
    <span className="he-row-side" data-tone={tone}>
      {side}
    </span>
  );

/** The choices, in the panel that Select and Picker open. Those with no more than a name stand beside each other where there is room. */
function Choices<T extends string>({ label, value, onChange, options, filter = "Find", none = "Nothing has this in its name.", close }: ChoicesProps<T> & { close: () => void }) {
  const head = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: -pause });
  const [query, setQuery] = useState("");
  const isMany = options.length >= many;
  const isTall = options.some((option) => option.sub !== undefined);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = options.filter(({ name, sub = "" }) => {
    const text = `${name} ${sub}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  const onKeyDown = (event: KeyboardEvent) => {
    const all = [...list.current!.querySelectorAll<HTMLElement>(".he-menu-item")];
    const at = all.indexOf(event.target as HTMLElement);
    if (at < 0 || event.metaKey || event.ctrlKey || event.altKey) return;
    const { key } = event;
    const go = (to: HTMLElement | null | undefined) => {
      event.preventDefault();
      to?.focus();
    };
    if (key === "Home") return go(all[0]);
    if (key === "End") return go(all.at(-1));
    // Beside each other, the arrow keys go through them as they stand. Below each other, the menu does that.
    const across = all.filter((item) => item.offsetTop === all[0]!.offsetTop).length;
    if (across > 1) {
      const isLastLine = at >= Math.floor((all.length - 1) / across) * across;
      if (key === "ArrowRight") return go(all[at + 1]);
      if (key === "ArrowLeft") return go(all[at - 1]);
      if (key === "ArrowDown") return go(all[at + across] ?? (isLastLine ? undefined : all.at(-1)));
      if (key === "ArrowUp") return go(all[at - across] ?? head.current!.querySelector("input"));
    }
    if (key.length !== 1) return;
    // What is typed goes into the field. Where there is none, it goes to the next name that begins with it.
    if (isMany) return key === " " ? undefined : head.current!.querySelector("input")!.focus();
    const goesOn = event.timeStamp - typed.current.at < pause;
    if (key === " " && !goesOn) return;
    const text = ((goesOn ? typed.current.text : "") + key).toLowerCase();
    typed.current = { text, at: event.timeStamp };
    const from = text.length > 1 ? at : at + 1;
    const order = all.map((_, i) => (from + i) % all.length);
    go(all[order.find((i) => found[i]!.name.toLowerCase().startsWith(text)) ?? at]);
  };

  return (
    <>
      <header ref={head} className="he-choices-head" data-many={isMany || undefined}>
        <h3>{label}</h3>
        {isMany ? (
          <div
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
              event.preventDefault(); // of the form it may be in
              if (words.length) list.current!.querySelector<HTMLElement>(".he-menu-item")?.click();
            }}
          >
            <SearchField label={filter} value={query} onChange={setQuery} />
          </div>
        ) : (
          <IconButton icon="fail" label="Close" onClick={close} />
        )}
      </header>
      <div ref={list} className="he-choices" role="listbox" aria-label={label} style={{ "--he-count": options.length } as CSSProperties} data-tall={isTall || undefined} data-beside={!(isTall || options.some((option) => option.full !== undefined)) || undefined} data-found={words.length > 0 || undefined} onKeyDown={onKeyDown}>
        {found.map((option) => {
          const { value: own, face, hue, name, sub, full, side, tone, ...rest } = option;
          return (
            <button key={own} {...rest} type="button" role="option" className="he-menu-item" aria-selected={own === value} onClick={() => onChange(own)}>
              <Sign of={option} />
              <span className="he-option-text">
                <span className="he-row-name">
                  <Highlight text={name} query={query} />
                </span>
                {sub && (
                  <span className="he-row-sub">
                    <Highlight text={sub} query={query} />
                  </span>
                )}
              </span>
              {full !== undefined && (
                <span className="he-option-full" data-tone={tone}>
                  <i style={{ width: `${Math.min(Math.max(full, 0), 1) * 100}%` }} />
                </span>
              )}
              <Side of={option} />
            </button>
          );
        })}
        {found.length === 0 && <p>{none}</p>}
      </div>
    </>
  );
}

interface PlaceProps {
  /** Which edge of its button the panel keeps to. */
  align?: "start" | "end";
  /** The panel is at least as wide as its button. */
  width?: number;
}

type SelectProps<T extends string> = ChoicesProps<T> & PlaceProps & { name?: string; placeholder?: string; large?: boolean } & Omit<ComponentPropsWithRef<"button">, "value" | "onChange" | "children" | "type" | "role" | "name">;

/**
 * Chooses one of several, in a form or on its own. Its panel shows what one decides by. In a Field its label is the same as there.
 * Up to four short choices need no panel: with Segments they are all in sight.
 */
export function Select<T extends string>({ label, value, onChange, options, filter, none, align = "start", width, name, placeholder = "Choose", large, disabled, className, ...rest }: SelectProps<T>) {
  const id = useId();
  const field = useContext(FieldContext);
  const [isOpen, setIsOpen] = useState(false);
  const chosen = options.find((option) => option.value === value);
  return (
    <>
      <button
        aria-label={field.id === undefined ? label : undefined}
        {...field}
        {...rest}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={id}
        popoverTarget={id}
        disabled={disabled}
        className={classes("he-input he-select", className)}
        data-large={large || undefined}
        onKeyDown={(event) => {
          rest.onKeyDown?.(event);
          if (isOpen || event.defaultPrevented || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
          event.preventDefault();
          event.currentTarget.click();
        }}
      >
        {chosen && <Sign of={chosen} />}
        <span className="he-row-name" data-none={!chosen || undefined}>
          {chosen?.name ?? placeholder}
        </span>
        {chosen && <Side of={chosen} />}
        <Icon name="chevron" />
      </button>
      {name !== undefined && <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />}
      <Opened id={id} label={label} align={align} width={width} choices onOpen={setIsOpen}>
        {(close) => <Choices label={label} value={value} onChange={onChange} options={options} filter={filter} none={none} close={close} />}
      </Opened>
    </>
  );
}

/** Select as a small button in a line of others, such as a run to compare with. It has its label in front of what was chosen. */
export function Picker<T extends string>({ label, value, onChange, options, filter, none, align = "start", width = 420, ...rest }: ChoicesProps<T> & PlaceProps & Attributes) {
  const id = useId();
  const chosen = options.find((option) => option.value === value);
  return (
    <>
      <Button {...rest} className="he-menu-button" popoverTarget={id} title={label}>
        <span>
          <span className="he-picker-label">{label}</span> {chosen && <Sign of={chosen} />}
          {chosen?.name}
        </span>
        <Icon name="chevron" />
      </Button>
      <Opened id={id} label={label} align={align} width={width} choices>
        {(close) => <Choices label={label} value={value} onChange={onChange} options={options} filter={filter} none={none} close={close} />}
      </Opened>
    </>
  );
}
