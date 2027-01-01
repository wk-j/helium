"use client";
import { type CSSProperties, type Key, type MouseEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { moveWithArrows } from "./arrows.ts";
import type { Attributes } from "./attributes.ts";
import { Button, IconButton } from "./button.tsx";
import { SearchField } from "./form.tsx";
import { Icon, type IconName, type IconPath } from "./icon.tsx";
import { Link } from "./link.tsx";
import { Highlight } from "./search.tsx";
import type { Tone } from "./tone.ts";

interface MenuProps extends Attributes {
  /** What the button opens, for screen readers and for a pointer resting on it. */
  label: string;
  /** What the button shows, unless it has words. */
  icon?: IconName | IconPath;
  /** The words on the button. */
  button?: ReactNode;
  /** Which edge of the button it keeps to. */
  align?: "start" | "end";
  width?: number;
  /** A MenuItem closes it by itself. For anything else that is a choice, this can be a function: it is given what closes the menu. */
  children: ReactNode | ((close: () => void) => ReactNode);
}

/** A button, and what it opens below it: choices, facts, or a few controls. What is in it is there only while it is open. */
export function Menu({ icon = "more", label, button, align = "end", width, children, ...rest }: MenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const close = () => menu.current?.hidePopover();
  const onClick = (event: MouseEvent) => {
    if ((event.target as Element).closest(".he-menu-item")) close();
  };
  return (
    <>
      {button === undefined ? (
        <IconButton {...rest} icon={icon} label={label} size={16} popoverTarget={id} />
      ) : (
        <Button {...rest} className="he-menu-button" popoverTarget={id} title={label}>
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
            close();
          } else moveWithArrows(event, ".he-picker-find input, .he-menu-item");
        }}
        onBeforeToggle={(event) => event.newState === "open" && setOpen(true)}
        onToggle={(event) => {
          if (event.newState === "closed") return setOpen(false);
          const first = (selector: string) => menu.current?.querySelector<HTMLElement>(selector);
          const current = first('.he-menu-item[aria-current], .he-day[aria-pressed="true"]');
          current?.scrollIntoView({ block: "nearest" });
          // So that one can type, or go through the choices with the arrow keys, at once.
          (first(".he-picker-find input") ?? current ?? first(".he-menu-item, .he-day:enabled"))?.focus({ preventScroll: true });
        }}
      >
        {open && (typeof children === "function" ? children(close) : children)}
      </div>
    </>
  );
}

interface MenuItemProps extends Attributes {
  to?: string;
  onClick?: () => void;
  current?: boolean;
  /** For what cannot be undone. */
  danger?: boolean;
  children: ReactNode;
}

/** Something to choose in a menu. Choosing it closes the menu. */
export function MenuItem({ to, onClick, current, danger, children, ...rest }: MenuItemProps) {
  const common = { ...rest, className: "he-menu-item", "data-danger": danger || undefined, "aria-current": current || undefined, onClick, children };
  return to === undefined ? <button type="button" {...common} /> : <Link to={to} {...common} />;
}

export interface Option<T extends string = string> extends Attributes {
  value: T;
  /** At the left: a Face, or an Avatar. */
  face?: ReactNode;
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
        {found.map(({ value: own, face, name, sub, side, tone = "soft", ...rest }) => (
          <MenuItem key={own} {...rest} data-face={face !== undefined || undefined} current={own === value} onClick={() => onChange(own)}>
            {face}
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

interface PickerProps<T extends string> extends OptionsProps<T>, Attributes {
  /** What is chosen with it. It stands on the button, before what was chosen. */
  label: string;
  align?: "start" | "end";
  width?: number;
}

/** Chooses one of many, such as a run to compare with. What is typed narrows them down, and Enter takes the first. For a few, use Segments or Select. */
export function Picker<T extends string>({ label, align = "start", width = 420, value, onChange, options, filter, none, ...rest }: PickerProps<T>) {
  const chosen = options.find((option) => option.value === value);
  return (
    <Menu
      {...rest}
      label={label}
      align={align}
      width={width}
      button={
        <>
          <span className="he-picker-label">{label}</span> {chosen?.face !== undefined && <span className="he-picker-face">{chosen.face}</span>}
          {chosen?.name}
        </>
      }
    >
      <Options value={value} onChange={onChange} options={options} filter={filter} none={none} />
    </Menu>
  );
}

interface DialogProps extends Attributes {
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
export function Dialog({ open, onClose, title, onSubmit, foot, width = 540, children, ...rest }: DialogProps) {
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
      {...rest}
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

interface PanelProps extends Attributes {
  open: boolean;
  /** Called when it is to close: by its button, or the Escape key while the focus is in it. */
  onClose: () => void;
  title: ReactNode;
  /** Beside the title: what goes on in it. It is read out when it changes. */
  status?: ReactNode;
  /** Small buttons before the one that closes it. */
  tools?: ReactNode;
  /** Stays in view below what scrolls: its buttons, or a field to type in. */
  foot?: ReactNode;
  /** Along the bottom of the page it is the last part of, instead of over the corner of the window. */
  wide?: boolean;
  children: ReactNode;
}

/** Lies over a part of the page, which can still be used: for what one works on beside it. What is in it is there only while it is open. */
export function Panel({ open, onClose, title, status, tools, foot, wide, children, ...rest }: PanelProps) {
  const id = useId();
  /** Where the focus last came from. */
  const from = useRef<HTMLElement>(undefined);
  useEffect(() => {
    if (!open) return;
    return () => {
      // It went away with the panel. When it is somewhere else, it stays there.
      if (document.activeElement === document.body) from.current?.focus({ preventScroll: true });
    };
  }, [open]);
  if (!open) return null;
  return (
    <section
      {...rest}
      className="he-panel"
      data-wide={wide || undefined}
      aria-labelledby={id}
      onFocus={({ currentTarget: panel, relatedTarget }) => {
        if (relatedTarget instanceof HTMLElement && !panel.contains(relatedTarget)) from.current = relatedTarget;
      }}
      onKeyDown={(event) => {
        // A menu or a field in it that the key was for has taken it already.
        if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
        event.preventDefault();
        onClose();
      }}
    >
      <header>
        <h2 id={id}>{title}</h2>
        <span role="status">{status}</span>
        {tools}
        <IconButton icon="fail" label="Close" onClick={onClose} />
      </header>
      <div className="he-panel-body">{children}</div>
      {foot && <footer>{foot}</footer>}
    </section>
  );
}

interface ToastProps extends Attributes {
  /** What is said: "The run was deleted." Without it nothing is shown. Let it stand there empty before, so that it is read out. */
  children?: ReactNode;
  /** What one can still do about it: a Button, such as Undo. */
  action?: ReactNode;
  /** Called when its time is over, or its button is pressed. */
  onClose: () => void;
  /** What it is about, such as the key of a run. About another, its time begins anew. */
  about?: Key;
  /** How long it stays, in milliseconds. The time stands still while a pointer or the focus is on it. */
  lasts?: number;
}

function ShownToast({ children, action, onClose, about, lasts }: ToastProps & { lasts: number }) {
  const [pointed, setPointed] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = pointed || focused;
  // The time does not begin anew when only the function is another one.
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => close.current(), lasts);
    return () => clearTimeout(timer);
  }, [held, lasts, about]);
  return (
    <div
      className="he-toast"
      onPointerEnter={() => setPointed(true)}
      onPointerLeave={() => setPointed(false)}
      onFocus={() => setFocused(true)}
      onBlur={({ currentTarget: toast, relatedTarget }) => setFocused(toast.contains(relatedTarget))}
    >
      <p>{children}</p>
      {action}
      <IconButton icon="fail" label="Close" onClick={onClose} />
    </div>
  );
}

/** Says at the bottom of the window what just happened, for a short time. For what came of a form, Outcome says it beside the button. */
export const Toast = ({ children, action, onClose, about, lasts = 8000, ...rest }: ToastProps) => (
  <div {...rest} className="he-toast-place" role="status">
    {children && (
      <ShownToast action={action} onClose={onClose} about={about} lasts={lasts}>
        {children}
      </ShownToast>
    )}
  </div>
);
