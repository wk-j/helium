"use client";
import { memo, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { Attributes } from "./attributes.ts";
import { Button } from "./button.tsx";
import type { Tone } from "./tone.ts";

export interface LogLine {
  key: string | number;
  /** Mostly words. It can also hold a link, a face, or a button that undoes what it tells. */
  text: ReactNode;
  /** When it came, as it is said: "9:12:04". */
  at?: string;
  tone?: Tone;
}

// A log gets lines all the time, and those it has stay as they are.
const Line = memo(({ line: { text, at, tone } }: { line: LogLine }) => (
  <div data-tone={tone}>
    {at !== undefined && <time>{at}</time>}
    <div>{text}</div>
  </div>
));

interface LogProps extends Attributes {
  title?: string;
  /** Said or done by somebody, rather than printed: in the font of text, with room between the lines. */
  prose?: boolean;
  /** From first to last. Pass the same objects again for those that were there before. */
  lines: readonly LogLine[];
  /** More may come. */
  live?: boolean;
  /** Said above the first line, when there were others before it. */
  earlier?: ReactNode;
  /** Said when there is no line. */
  empty?: ReactNode;
}

/** What something prints while it runs. It stays at its end, until one scrolls up to read; then it says how much came since, and leads back. */
export function Log({ title, prose, lines, live, earlier, empty = prose ? "Nothing was said yet." : "Nothing was printed yet.", ...rest }: LogProps) {
  const box = useRef<HTMLDivElement>(null);
  /** The last line that was there when one scrolled up. Without it, the log is at its end. */
  const [seen, setSeen] = useState<LogLine["key"]>();
  const follows = seen === undefined;
  useLayoutEffect(() => {
    if (follows) box.current!.scrollTop = box.current!.scrollHeight;
  }, [lines, follows]);
  const since = follows ? 0 : lines.length - 1 - lines.findLastIndex((line) => line.key === seen);
  return (
    <div {...rest} className="he-well he-log" data-prose={prose || undefined}>
      {title && <h3>{title}</h3>}
      <div
        ref={box}
        className="he-log-lines"
        tabIndex={0}
        role="region"
        aria-label={title ?? "Log"}
        onScroll={({ currentTarget: { scrollHeight, scrollTop, clientHeight } }) => {
          const isAtEnd = scrollHeight - scrollTop - clientHeight < 24;
          if (isAtEnd !== follows) setSeen(isAtEnd ? undefined : lines.at(-1)?.key);
        }}
      >
        {earlier && <p>{earlier}</p>}
        {lines.length === 0 && <p>{empty}</p>}
        {lines.map((line) => (
          <Line key={line.key} line={line} />
        ))}
      </div>
      {!follows && (live || since > 0) && (
        <Button
          icon="chevron"
          onClick={() => {
            setSeen(undefined);
            box.current!.focus({ preventScroll: true }); // this button goes away
          }}
        >
          {since === 0 ? "To the end" : since === 1 ? "1 new line" : `${since} new lines`}
        </Button>
      )}
    </div>
  );
}
