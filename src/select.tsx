"use client";
import { type ComponentPropsWithRef, type KeyboardEvent, type ReactNode, useContext, useId, useRef, useState } from "react";
import type { Attributes } from "./attributes.ts";
import { Button, IconButton } from "./button.tsx";
import { classes } from "./classes.ts";
import { FieldContext, SearchField } from "./form.tsx";
import type { Hue } from "./hue.ts";
import { Icon, type IconName, type IconPath } from "./icon.tsx";
import { Swatch } from "./meter.tsx";
import { MenuGroup, Opened } from "./overlay.tsx";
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
  /** It cannot be chosen now: why, which is said in place of sub. */
  not?: string | false;
}

/** Options that have something in common which helps to decide, such as where they run. */
export interface OptionGroup<T extends string = string> {
  name: string;
  note?: string;
  icon?: IconName | IconPath;
  options: readonly Option<T>[];
}

type Options<T extends string> = readonly Option<T>[] | readonly OptionGroup<T>[];

const groupsOf = <T extends string>(options: Options<T>) => (options[0] && "options" in options[0] ? (options as readonly OptionGroup<T>[]) : undefined);
const allOf = <T extends string>(options: Options<T>) => groupsOf(options)?.flatMap((group) => group.options) ?? (options as readonly Option<T>[]);
const subOf = ({ not, sub }: Option) => not || sub;

interface ChoicesProps<T extends string> {
  /** What is chosen with it. */
  label: string;
  value?: T;
  onChange: (value: T) => void;
  /** Or groups of them, which stand beside each other. */
  options: Options<T>;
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
  const all = allOf(options);
  const isMany = all.length >= many;
  const isTall = all.some((option) => subOf(option) !== undefined);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const fits = (option: Option<T>, group = "") => {
    const text = `${option.name} ${subOf(option) ?? ""} ${group}`.toLowerCase();
    return words.every((word) => text.includes(word));
  };
  const groups = groupsOf(options)
    ?.map((group) => ({ ...group, options: group.options.filter((option) => fits(option, group.name)) }))
    .filter((group) => group.options.length > 0);
  const found = groups ? allOf(groups) : all.filter((option) => fits(option));
  /** Enter takes it. */
  const first = words.length > 0 ? found.find((option) => !option.not) : undefined;
  const search = (next: string) => {
    // As high as with all of them, so that nothing moves while one types.
    if (!query) list.current!.style.flexBasis = `${list.current!.offsetHeight}px`;
    setQuery(next);
  };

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
    const across = groups ? 1 : all.filter((item) => item.offsetTop === all[0]!.offsetTop).length;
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

  const draw = (option: Option<T>) => {
    const { value: own, face, hue, name, sub: _, full, side, tone, not, ...rest } = option;
    const sub = subOf(option);
    return (
      <button key={own} {...rest} type="button" value={own} role="option" className="he-menu-item" aria-selected={own === value} aria-disabled={not ? true : undefined} data-first={option === first || undefined} onClick={not ? undefined : () => onChange(own)}>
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
  };

  return (
    <>
      <header ref={head} className="he-menu-head" data-many={isMany || undefined}>
        <h3>{label}</h3>
        {isMany ? (
          <div
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
              event.preventDefault(); // of the form it may be in
              if (!first) return;
              onChange(first.value);
              close();
            }}
          >
            <SearchField label={filter} value={query} onChange={search} />
          </div>
        ) : (
          <IconButton icon="fail" label="Close" onClick={close} />
        )}
      </header>
      <div ref={list} className="he-choices" role="listbox" aria-label={label} data-tall={isTall || undefined} data-groups={groups ? "" : undefined} data-beside={!(groups || isTall || all.some((option) => option.full !== undefined)) || undefined} onKeyDown={onKeyDown}>
        {groups
          ? groups.map((group) => (
              <MenuGroup key={group.name} title={group.name} note={group.note} icon={group.icon}>
                {group.options.map(draw)}
              </MenuGroup>
            ))
          : found.map(draw)}
        {found.length === 0 && <p>{none}</p>}
      </div>
    </>
  );
}

/** Room for two groups beside each other. */
const wide = 540;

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
export function Select<T extends string>({ label, value, onChange, options, filter, none, align = "start", width = groupsOf(options) && wide, name, placeholder = "Choose", large, disabled, className, ...rest }: SelectProps<T>) {
  const id = useId();
  const field = useContext(FieldContext);
  const [isOpen, setIsOpen] = useState(false);
  const chosen = allOf(options).find((option) => option.value === value);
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
export function Picker<T extends string>({ label, value, onChange, options, filter, none, align = "start", width = groupsOf(options) ? wide : 420, ...rest }: ChoicesProps<T> & PlaceProps & Attributes) {
  const id = useId();
  const chosen = allOf(options).find((option) => option.value === value);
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
