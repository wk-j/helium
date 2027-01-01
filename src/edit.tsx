"use client";
import { type ChangeEvent, type InputHTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { Attributes } from "./attributes.ts";
import { IconButton } from "./button.tsx";

type FieldAttributes = Pick<InputHTMLAttributes<HTMLInputElement>, "type" | "min" | "max" | "step" | "required" | "maxLength" | "placeholder" | "inputMode" | "autoCapitalize" | "autoComplete" | "spellCheck"> & Attributes;

interface EditInPlaceProps extends Attributes {
  /** What it is, such as "Description". Only for screen readers. */
  label: string;
  value: string;
  /** Gets what was written, when it is something else. It stays open when this gives false, or a promise of it, so that nothing typed is lost. */
  onSave: (value: string) => unknown;
  /** Said in its place while there is nothing: "Add a description". */
  empty?: string;
  /** It may have several lines, so Enter begins a new one. Leaving it, or Enter with ⌘ or Ctrl, saves. */
  lines?: boolean;
  /** For the field. With a type such as "number" or "date" it is an input. One that is required goes back to what it was when it is left empty. */
  field?: FieldAttributes;
  /** Only shows it. */
  readOnly?: boolean;
  /** How the value is shown, when not as it was typed: a link, or Markdown in Prose. */
  children?: ReactNode;
}

/** Text that becomes a field where it stands, with its font. Enter or leaving it saves, Escape does not. */
export function EditInPlace({ label, value, onSave, empty = label, lines, field, readOnly, children, ...rest }: EditInPlaceProps) {
  /** What is being written. Without it, the value is only shown. */
  const [draft, setDraft] = useState<string>();
  const [saving, setSaving] = useState(false);
  const control = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const hadFocus = useRef(false);
  const isOpen = draft !== undefined;

  useLayoutEffect(() => {
    const element = control.current;
    if (element) {
      element.focus();
      // A short text is marked, to be written over. In a long one it goes on at the end.
      if (lines) element.setSelectionRange(element.value.length, element.value.length);
      else element.select();
    } else if (hadFocus.current) {
      hadFocus.current = false;
      opener.current?.focus();
    }
  }, [isOpen, lines]);

  const open = () => setDraft(value);
  const close = () => {
    // Who pressed a key is still in the field. Who pressed something else is there, and stays there.
    hadFocus.current = document.activeElement === control.current;
    setDraft(undefined);
  };
  const finish = async () => {
    if (draft === undefined || saving) return;
    const next = draft.trim();
    if (next === value.trim() || (!next && field?.required)) return close();
    const element = control.current!;
    if (!(document.activeElement === element ? element.reportValidity() : element.checkValidity())) return;
    setSaving(true);
    try {
      if ((await onSave(next)) !== false) close();
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) {
    const onPress = (event: MouseEvent) => {
      // A link in it stays a link, and words can be marked to copy them.
      if (!(event.target as Element).closest("a, button") && getSelection()?.isCollapsed !== false) open();
    };
    return (
      <div {...rest} className="he-edit">
        {value === "" ? (
          !readOnly && (
            <button ref={opener} type="button" className="he-edit-empty" onClick={open}>
              {empty}
            </button>
          )
        ) : readOnly ? (
          (children ?? <span>{value}</span>)
        ) : (
          <div className="he-edit-shown" onClick={onPress}>
            {children ?? <span>{value}</span>}
            <IconButton ref={opener} icon="pen" label={`Edit ${label}`} onClick={open} />
          </div>
        )}
      </div>
    );
  }

  const common = {
    ...field,
    ref: control,
    value: draft,
    readOnly: saving,
    "aria-label": label,
    "aria-busy": saving || undefined,
    onBlur: () => void finish(),
    onKeyDown: (event: KeyboardEvent) => {
      // Enter that ends a word of Japanese is not for the field. Safari tells so only by this number.
      if (event.nativeEvent.isComposing || event.keyCode === 229) return;
      if (event.key === "Escape") {
        event.preventDefault(); // or a dialog it is in would close
        if (!saving) close();
      } else if (event.key === "Enter" && (!lines || event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        void finish();
      }
    },
  };
  return (
    <div {...rest} className="he-edit">
      {field?.type ? (
        <input {...common} onChange={(event) => setDraft(event.target.value)} />
      ) : (
        <textarea {...common} rows={1} data-lines={lines || undefined} onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setDraft(lines ? event.target.value : event.target.value.replace(/\s*\n\s*/g, " "))} />
      )}
    </div>
  );
}
