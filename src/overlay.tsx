"use client";
import { type MouseEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { moveWithArrows } from "./arrows.ts";
import { Button, IconButton } from "./button.tsx";
import { Icon, type IconName } from "./icon.tsx";
import { Link } from "./link.tsx";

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
        onKeyDown={(event) => moveWithArrows(event, ".he-menu-item")}
        onBeforeToggle={(event) => event.newState === "open" && setOpen(true)}
        onToggle={(event) => {
          if (event.newState === "closed") setOpen(false);
          // So that the arrow keys go through the choices at once.
          else (menu.current?.querySelector<HTMLElement>(".he-menu-item[aria-current]") ?? menu.current?.querySelector<HTMLElement>(".he-menu-item"))?.focus();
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
