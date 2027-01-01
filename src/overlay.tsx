"use client";
import { createContext, type CSSProperties, type Key, type MouseEvent, type ReactNode, useContext, useEffect, useId, useRef, useState } from "react";
import { moveBetweenGroups, moveWithArrows } from "./arrows.ts";
import type { Attributes } from "./attributes.ts";
import { Button, IconButton } from "./button.tsx";
import { Icon, type IconName, type IconPath } from "./icon.tsx";
import { Link } from "./link.tsx";

interface OpenedProps {
  /** Of the button that opens it, this is the popoverTarget. */
  id: string;
  label: string;
  /** Which edge of the button it keeps to. */
  align?: "start" | "end";
  width?: number;
  /** It is the panel of Select and Picker, which is at least as wide as its button. */
  choices?: boolean;
  onOpen?: (open: boolean) => void;
  /** A MenuItem closes it by itself. For anything else that is a choice, this can be a function: it is given what closes it. */
  children: ReactNode | ((close: () => void) => ReactNode);
}

/** What a button opens below it. On a phone it is a sheet at the bottom. */
export function Opened({ id, label, align = "end", width, choices, onOpen, children }: OpenedProps) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const close = () => menu.current?.hidePopover();
  const turn = (next: boolean) => {
    setOpen(next);
    onOpen?.(next);
  };
  const onClick = (event: MouseEvent) => {
    if ((event.target as Element).closest(".he-menu-item:not([aria-disabled], [data-stays])")) close();
  };
  return (
    <div
      ref={menu}
      id={id}
      popover="auto"
      className="he-menu"
      data-align={align}
      data-choices={choices || undefined}
      style={{ "--he-wide": width && `${width}px` } as CSSProperties}
      aria-label={label}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          // A search field would keep it to itself. And a dialog that the menu is in stays.
          event.preventDefault();
          close();
        } else {
          moveWithArrows(event, ".he-menu-head input, .he-menu-item");
          moveBetweenGroups(event, ".he-menu-group", ".he-menu-item");
        }
      }}
      // This comes at once, toggle only later. Opened again before that, it would still show what was done in it.
      onBeforeToggle={(event) => turn(event.newState === "open")}
      onToggle={(event) => {
        if (event.newState === "closed") return;
        const first = (selector: string) => menu.current?.querySelector<HTMLElement>(selector);
        const current = first('.he-menu-item:is([aria-current], [aria-selected="true"]), .he-day[aria-pressed="true"]');
        current?.scrollIntoView({ block: "nearest" });
        // So that one can type, or go through the choices with the arrow keys, at once. On a phone the keyboard would cover them.
        const field = matchMedia("(max-width: 800px)").matches ? undefined : first(".he-menu-head input");
        (field ?? current ?? first(".he-menu-item, .he-day:enabled"))?.focus({ preventScroll: true });
      }}
    >
      {open && (typeof children === "function" ? children(close) : children)}
    </div>
  );
}

interface MenuProps extends Attributes, Pick<OpenedProps, "align" | "width" | "children"> {
  /** What the button opens, for screen readers and for a pointer resting on it. */
  label: string;
  /** What the button shows, unless it has words. */
  icon?: IconName | IconPath;
  /** The words on the button. */
  button?: ReactNode;
  /** At the foot, such as why some of it cannot be done now. */
  note?: ReactNode;
}

/** The id of the note of the menu that something is in. */
const Note = createContext<string | undefined>(undefined);

/**
 * A button, and what it opens below it: things to do, facts, or a few controls. What is in it is there only while it is open.
 * On a phone it is a sheet at the bottom, with its label on it. To choose one of many, use Select or Picker.
 */
export function Menu({ icon = "more", label, button, align, width, note, children, ...rest }: MenuProps) {
  const id = useId();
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
      <Opened id={id} label={label} align={align} width={width}>
        {(close) => (
          <Note value={note ? `${id}-note` : undefined}>
            <header className="he-menu-head">
              <h3>{label}</h3>
              <IconButton icon="fail" label="Close" onClick={close} />
            </header>
            {typeof children === "function" ? children(close) : children}
            {note && (
              <p id={`${id}-note`} className="he-menu-note">
                {note}
              </p>
            )}
          </Note>
        )}
      </Opened>
    </>
  );
}

interface MenuGroupProps extends Attributes {
  title: string;
  /** What they have in common, below the title. */
  note?: ReactNode;
  icon?: IconName | IconPath;
  children: ReactNode;
}

/** Things in a menu that belong together: put MenuItem in it. Groups stand beside each other, so that all is in sight, and below each other where there is no room. */
export function MenuGroup({ title, note, icon, children, ...rest }: MenuGroupProps) {
  const id = useId();
  return (
    <div {...rest} className="he-menu-group" role="group" aria-labelledby={id}>
      <div className="he-menu-title">
        {icon && <Icon name={icon} size={16} />}
        <span>
          <strong id={id}>{title}</strong>
          {note && <small>{note}</small>}
        </span>
      </div>
      {children}
    </div>
  );
}

interface MenuItemProps extends Attributes {
  to?: string;
  onClick?: () => void;
  current?: boolean;
  /** For what cannot be undone. */
  danger?: boolean;
  icon?: IconName | IconPath;
  /** At the left, in place of an icon: a Face, or an Avatar. */
  face?: ReactNode;
  /** Below its name. */
  sub?: ReactNode;
  /** At the right. */
  side?: ReactNode;
  /** It cannot be chosen now: why, which is said in place of sub. Only true where the note of the menu says it. */
  not?: string | boolean;
  /** The menu stays open, as it shows something else then. */
  stays?: boolean;
  children: ReactNode;
}

/** Something to choose in a menu. Choosing it closes the menu. What cannot be chosen stays in its place, so that one finds it again. */
export function MenuItem({ to, onClick, current, danger, icon, face, sub, side, not, stays, children, ...rest }: MenuItemProps) {
  const noteId = useContext(Note);
  const below = typeof not === "string" && not ? not : sub;
  const common = {
    ...rest,
    className: "he-menu-item",
    "data-danger": danger || undefined,
    "data-stays": stays || undefined,
    "aria-current": current || undefined,
    children: (
      <>
        {face}
        {icon && <Icon name={icon} size={16} />}
        {below === undefined ? (
          children
        ) : (
          <span className="he-menu-text">
            {children}
            <small>{below}</small>
          </span>
        )}
        {side !== undefined && <span className="he-menu-side">{side}</span>}
      </>
    ),
  };
  if (not) return <button type="button" {...common} aria-disabled aria-describedby={not === true ? noteId : undefined} />;
  return to === undefined ? <button type="button" {...common} onClick={onClick} /> : <Link to={to} {...common} onClick={onClick} />;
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
      tabIndex={-1} // so that Escape is for it also after its ground was pressed
      className="he-panel"
      data-wide={wide || undefined}
      aria-labelledby={id}
      onFocus={({ currentTarget: panel, relatedTarget }) => {
        if (relatedTarget instanceof HTMLElement && !panel.contains(relatedTarget)) from.current = relatedTarget;
      }}
      onKeyDown={(event) => {
        // A menu or a field in it that the key was for has taken it already.
        if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing) return;
        // Or it is for a menu that was opened just now, and does not have the focus yet. The browser closes that.
        if (event.currentTarget.querySelector(":popover-open")) return;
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
