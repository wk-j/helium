"use client";
import { type Key, type ReactNode, useEffect, useRef, useState } from "react";
import type { Attributes } from "./attributes.ts";
import { Button, type ButtonProps, IconButton } from "./button.tsx";
import { Icon } from "./icon.tsx";

interface DropZoneProps extends Attributes {
  /** Said over it while something is held there: "Drop to add files". */
  label: ReactNode;
  /** Gets the files that were dropped or pasted, of any kind and size. */
  onFiles: (files: File[]) => void;
  /** Also takes text. What is dropped or pasted in a field stays there. */
  onText?: (text: string) => void;
  /** All of the window takes it. Of these there is one on a page. */
  page?: boolean;
  children?: ReactNode;
}

const isField = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || target.matches("input:not([type=range], [type=checkbox], [type=radio]), textarea, select"));

/** Browsers tell again and again that something is held over the page, but not in the same way that it left. */
const goneAfter = 400;

/** Takes files that are dropped on what is in it, or pasted while the focus is there. Put a FileButton beside it, for who can do neither. */
export function DropZone({ label, onFiles, onText, page, children, ...rest }: DropZoneProps) {
  const root = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);
  const timer = useRef(0);
  /** Something of the page itself is dragged, such as a row to another place. */
  const own = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const zone = root.current!;
    const target: HTMLElement | Document = page ? document : zone;
    /** Nothing behind an open dialog takes anything. */
    const isBehind = () => {
      const dialog = document.querySelector("dialog[open]");
      return dialog !== null && !dialog.contains(zone);
    };
    const takes = (event: DragEvent) => {
      if (event.defaultPrevented || own.current || isBehind()) return false;
      const types = event.dataTransfer?.types ?? [];
      // A field takes text by itself, but would have the browser open a file.
      return types.includes("Files") || (onText !== undefined && types.includes("text/plain") && !isField(event.target));
    };
    /** Behind a dialog a page takes no file, but the browser must not open it in place of the page either. */
    const refuse = (event: DragEvent) => {
      if (!page || event.defaultPrevented || own.current || !isBehind() || !event.dataTransfer?.types.includes("Files") || (event.target as Element).matches('input[type="file"]')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "none";
    };
    const listeners = {
      dragover(event: DragEvent) {
        if (!takes(event)) return refuse(event);
        event.preventDefault();
        event.dataTransfer!.dropEffect = "copy";
        setOver(true);
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setOver(false), goneAfter);
      },
      drop(event: DragEvent) {
        if (!takes(event)) return refuse(event);
        event.preventDefault();
        clearTimeout(timer.current);
        setOver(false);
        // A picture from another page comes with its address, too.
        const files = [...event.dataTransfer!.files];
        const text = event.dataTransfer!.getData("text/plain");
        if (files.length > 0) onFiles(files);
        else if (text.trim()) onText?.(text);
      },
      paste(event: ClipboardEvent) {
        const data = event.clipboardData;
        if (!data || event.defaultPrevented || isBehind()) return;
        let text = data.getData("text/plain");
        let files = [...data.files];
        // Word and Excel add a picture of the text that was copied, and Finder the name of the file.
        if (text && text !== files[0]?.name) files = [];
        else text = "";
        // A field takes its text itself. One that is not in here has nothing to do with this.
        if (isField(event.target) && (files.length === 0 || !zone.contains(event.target as Node))) return;
        if (files.length > 0) onFiles(files);
        else if (onText && text.trim()) onText(text);
        else return;
        event.preventDefault();
      },
    };
    const onStart = () => {
      own.current = true;
    };
    const onEnd = () => {
      own.current = false;
    };
    const entries = Object.entries(listeners) as [string, EventListener][];
    for (const [type, listener] of entries) target.addEventListener(type, listener);
    document.addEventListener("dragstart", onStart);
    document.addEventListener("dragend", onEnd);
    return () => {
      for (const [type, listener] of entries) target.removeEventListener(type, listener);
      document.removeEventListener("dragstart", onStart);
      document.removeEventListener("dragend", onEnd);
    };
  }, [page, onFiles, onText]);

  return (
    <div {...rest} ref={root} className="he-drop" data-page={page || undefined}>
      {children}
      {over && (
        <div className="he-drop-over">
          <strong>{label}</strong>
        </div>
      )}
    </div>
  );
}

interface FileButtonProps extends Omit<ButtonProps, "onClick"> {
  onFiles: (files: File[]) => void;
  /** What can be chosen: "image/*,.pdf". */
  accept?: string;
  /** Only one at a time. */
  single?: boolean;
}

/** A button that lets one choose files. */
export function FileButton({ onFiles, accept, single, ...rest }: FileButtonProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button icon="file" {...rest} onClick={() => input.current!.click()} />
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={!single}
        onChange={({ target }) => {
          const files = [...(target.files ?? [])];
          target.value = ""; // so that the same file can be chosen again
          if (files.length > 0) onFiles(files);
        }}
      />
    </>
  );
}

export interface Attachment extends Attributes {
  key: Key;
  name: string;
  /** Where its picture is, when it has one. */
  src?: string;
  /** Its size, or what is wrong with it. */
  note?: ReactNode;
  /** It is still being read or sent. */
  busy?: boolean;
}

interface AttachmentsProps extends Attributes {
  label?: string;
  of: readonly Attachment[];
  /** Without it, they stay. */
  onRemove?: (key: Key) => void;
}

/** Files that go with something, before or after they are sent. Without any, nothing is shown. */
export const Attachments = ({ label = "Files", of, onRemove, ...rest }: AttachmentsProps) =>
  of.length > 0 && (
    <ul {...rest} className="he-attachments" aria-label={label}>
      {of.map(({ key, name, src, note, busy, ...own }) => (
        <li key={key} {...own} title={name} aria-busy={busy || undefined}>
          {src && !busy ? <img src={src} alt="" /> : <Icon name={busy ? "running" : "file"} size={16} />}
          <span>
            <strong>{name}</strong>
            {note && <small>{note}</small>}
          </span>
          {onRemove && <IconButton icon="fail" size={12} label={`Remove ${name}`} onClick={() => onRemove(key)} />}
        </li>
      ))}
    </ul>
  );
