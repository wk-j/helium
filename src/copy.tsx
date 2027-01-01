"use client";
import { type ReactNode, useEffect, useState } from "react";
import { Button, IconButton, Press, PressMark } from "./button.tsx";
import type { IconName } from "./icon.tsx";
import { Caption } from "./text.tsx";
import type { Tone } from "./tone.ts";

/** Copies text, and says for a moment that it did, or that it could not. */
export function useCopy(text: string) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(""), 1600);
    return () => clearTimeout(timer);
  }, [state]);
  // Without https a browser has no clipboard to write to.
  const copy = () =>
    void Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .then(
        () => setState("copied"),
        () => setState("failed"),
      );
  return [state, copy] as const;
}

const says = { "": undefined, copied: "Copied", failed: "Could not copy" };

/** Copies text. Without words of its own it is an icon. */
export function CopyButton({ text, label = "Copy", children }: { text: string; label?: string; children?: ReactNode }) {
  const [state, copy] = useCopy(text);
  if (children === undefined)
    return (
      <>
        <IconButton icon={state === "copied" ? "pass" : state === "failed" ? "fail" : "copy"} label={says[state] ?? label} onClick={copy} />
        <span className="he-only-read" role="status">
          {says[state]}
        </span>
      </>
    );
  return (
    <Button onClick={copy}>
      <span aria-live="polite">{says[state] ?? children}</span>
    </Button>
  );
}

/** A command, and the button that copies it. */
export const Command = ({ title, children }: { title?: string; children: string }) => (
  <div className="he-well he-command">
    {title && <h3>{title}</h3>}
    <pre>{children}</pre>
    <CopyButton text={children} label="Copy the command" />
  </div>
);

interface HandOverProps {
  /** What is copied. */
  text: string;
  title?: string;
  /** What the title becomes once it is copied. */
  done?: string;
  note?: ReactNode;
}

/** The main thing to do on a page whose work is done by an agent: copies what the agent needs to know. */
export function HandOver({ text, title = "Hand to the agent", done = "Copied for the agent", note }: HandOverProps) {
  const [state, copy] = useCopy(text);
  return (
    <div className="he-hand-over">
      <Press icon={state === "copied" ? "pass" : "copy"} label={title} onClick={copy} />
      <Caption title={state === "copied" ? done : (says[state] ?? title)} note={note} live />
    </div>
  );
}

/** Stands where HandOver would, when there is nothing to hand over: all is well, or it is up to a person. */
export const NothingToHandOver = ({ title = "Nothing is open", note, icon, tone }: { title?: string; note?: ReactNode; icon?: IconName; tone?: Tone }) => (
  <div className="he-hand-over">
    <PressMark icon={icon} tone={tone} />
    <Caption title={title} note={note} />
  </div>
);
