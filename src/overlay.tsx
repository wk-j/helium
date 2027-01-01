"use client";
import { type CSSProperties, type MouseEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { moveWithArrows } from "./arrows.ts";
import { Button, IconButton } from "./button.tsx";
import { SearchField } from "./form.tsx";
import { Icon, type IconName } from "./icon.tsx";
import { Link } from "./link.tsx";
import { Highlight } from "./search.tsx";
import type { Tone } from "./tone.ts";

interface MenuProps {
  /** What the button opens, for screen readers and for a pointer resting on it. */
  label: string;
  /** What the button shows, unless it has words. */
  icon?: IconName;
  /** The words on the button. */
  button?: ReactNode;
  /** Which edge of the button it keeps to. */
  align?: "start" | "end";
  width?: number;
  children: ReactNode;
}

/** A button, and what it opens below it: choices, facts, or a few controls. What is in it is there only while it is open. */
export function Menu({ icon = "more", label, button, align = "end", width, children }: MenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const onClick = (event: MouseEvent) => {
    if ((event.target as Element).closest(".he-menu-item")) menu.current?.hidePopover();
  };
  return (
    <>
      {button === undefined ? (
        <IconButton icon={icon} label={label} size={16} popoverTarget={id} />
      ) : (
        <Button className="he-menu-button" popoverTarget={id} title={label}>
          <span>{button}</span>
          <Icon name="chevron" />
        </Button>
      )}
      <div
        ref={menu}
        id={id}
        popover="auto"
        className="he-menu"
        data-align={align}
        style={{ width }}
        aria-label={label}
        onClick={onClick}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            // A search field would keep it to itself. And a dialog that the menu is in stays.
            event.preventDefault();
            menu.current?.hidePopover();
          } else moveWithArrows(event, ".he-picker-find input, .he-menu-item");
        }}
        onBeforeToggle={(event) => event.newState === "open" && setOpen(true)}
        onToggle={(event) => {
          if (event.newState === "closed") return setOpen(false);
          const first = (selector: string) => menu.current?.querySelector<HTMLElement>(selector);
          const current = first(".he-menu-item[aria-current]");
          current?.scrollIntoView({ block: "nearest" });
          // So that one can type, or go through the choices with the arrow keys, at once.
          (first(".he-picker-find input") ?? current ?? first(".he-menu-item"))?.focus({ preventScroll: true });
        }}
      >
        {open && children}
      </div>
    </>
  );
}

interface MenuItemProps {
  to?: string;
  onClick?: () => void;
  current?: boolean;
  /** For what cannot be undone. */
  danger?: boolean;
  children: ReactNode;
}

/** Something to choose in a menu. Choosing it closes the menu. */
export function MenuItem({ to, onClick, current, danger, children }: MenuItemProps) {
  const common = { className: "he-menu-item", "data-danger": danger || undefined, "aria-current": current || undefined, onClick, children };
  return to === undefined ? <button type="button" {...common} /> : <Link to={to} {...common} />;
}

export interface Option<T extends string = string> {
  value: T;
  name: string;
  sub?: string;
  /** At the right, in the colour of the tone. */
  side?: ReactNode;
  tone?: Tone;
}

interface OptionsProps<T extends string> {
  value?: T;
  onChange: (value: T) => void;
  options: readonly Option<T>[];
  /** What the field asks for. */
  filter?: string;
  /** Said when no option has what was typed. */
  none?: ReactNode;
}

function Options<T extends string>({ value, onChange, options, filter = "Filter", none = "Nothing has this in its name." }: OptionsProps<T>) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = options.filter(({ name, sub = "" }) => {
    const text = `${name} ${sub}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  return (
    <>
      <div
        className="he-picker-find"
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          event.preventDefault(); // of the form it may be in
          if (words.length) event.currentTarget.parentElement!.querySelector<HTMLElement>(".he-menu-item")?.click();
        }}
      >
        <SearchField label={filter} value={query} onChange={setQuery} />
      </div>
      {/* As high as all of them, so that nothing moves while one types. */}
      <div className="he-picker-found" style={{ "--he-count": options.length } as CSSProperties} data-short={!options.some((option) => option.sub) || undefined}>
        {found.map(({ value: own, name, sub, side, tone = "soft" }) => (
          <MenuItem key={own} current={own === value} onClick={() => onChange(own)}>
            <span className="he-row-name">
              <Highlight text={name} query={query} />
            </span>
            {sub && (
              <span className="he-row-sub">
                <Highlight text={sub} query={query} />
              </span>
            )}
            {side !== undefined && (
              <span className="he-row-side" data-tone={tone}>
                {side}
              </span>
            )}
          </MenuItem>
        ))}
        {found.length === 0 && <p>{none}</p>}
      </div>
    </>
  );
}

interface PickerProps<T extends string> extends OptionsProps<T> {
  /** What is chosen with it. It stands on the button, before what was chosen. */
  label: string;
  align?: "start" | "end";
  width?: number;
}

/** Chooses one of many, such as a run to compare with. What is typed narrows them down, and Enter takes the first. For a few, use Segments or Select. */
export const Picker = <T extends string>({ label, align = "start", width = 420, ...options }: PickerProps<T>) => (
  <Menu
    label={label}
    align={align}
    width={width}
    button={
      <>
        <span className="he-picker-label">{label}</span> {options.options.find((option) => option.value === options.value)?.name}
      </>
    }
  >
    <Options {...options} />
  </Menu>
);

interface DialogProps {
  open: boolean;
  /** Called when it is to close: by its button, or the Escape key. */
  onClose: () => void;
  title: ReactNode;
  /** Makes it a form. The button with type="submit" in the foot, and the Enter key, call it. */
  onSubmit?: () => void;
  /** Its buttons. The one that does what the dialog is for comes last. */
  foot?: ReactNode;
  width?: number;
  children: ReactNode;
}

/** Asks for something before anything else can be done. What is in it is there only while it is open. */
export function Dialog({ open, onClose, title, onSubmit, foot, width = 540, children }: DialogProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    if (open && !element.open) {
      element.showModal();
      // By itself it would begin at the button that closes it.
      const first = ":is(input, select, textarea, button, a[href]):not(:disabled)";
      (element.querySelector<HTMLElement>(`.he-dialog-body ${first}`) ?? element.querySelector<HTMLElement>(`footer ${first}`))?.focus();
    } else if (!open && element.open) element.close();
  }, [open]);
  const content = (
    <>
      <header>
        <h2 id={id}>{title}</h2>
        <IconButton icon="fail" label="Close" onClick={onClose} />
      </header>
      <div className="he-dialog-body">{children}</div>
      {foot && <footer>{foot}</footer>}
    </>
  );
  return (
    <dialog
      ref={dialog}
      className="he-dialog"
      aria-labelledby={id}
      style={{ maxWidth: width }}
      onCancel={(event) => {
        if (event.target !== dialog.current) return; // of a file picker in it
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => event.target === dialog.current && open && onClose()}
    >
      {open &&
        (onSubmit ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit();
            }}
          >
            {content}
          </form>
        ) : (
          content
        ))}
    </dialog>
  );
}
