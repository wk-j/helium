"use client";
import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import type { Attributes } from "./attributes.ts";

/** The time each second, or the one at which it was stopped. */
export function useNow(stoppedAt?: number) {
  const [now, setNow] = useState(Date.now);
  const runs = stoppedAt === undefined;
  useLayoutEffect(() => {
    if (!runs) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [runs]);
  return stoppedAt ?? now;
}

/** Moves an element as if it had begun to at since, and evenly after that: the browser does it, without drawing again. */
function useRun<E extends Element>(keyframes: Keyframe[], length: number, since: number, until?: number) {
  const ref = useRef<E>(null);
  const frames = JSON.stringify(keyframes);
  useLayoutEffect(() => {
    const run = ref.current?.animate?.(JSON.parse(frames), { duration: length, fill: "both" });
    if (!run) return;
    if (until === undefined) run.startTime = since - (Date.now() - performance.now());
    else {
      run.pause();
      run.currentTime = Math.min(length, Math.max(0, until - since));
    }
    return () => run.cancel();
  }, [frames, length, since, until]);
  return ref;
}

interface TrackProps extends Attributes {
  /** When it began, in milliseconds since 1970. */
  since: number;
  /** When it ended. Without it, it is still under way. */
  until?: number;
  /** How long it may take, in milliseconds. */
  limit: number;
  /** How long it usually takes. */
  usual?: number;
  usualLabel?: string;
  limitLabel?: string;
}

/** The time that something may take, as a line that it walks. The line is amber from when it usually is done. */
export function Track({ since, until, limit, usual, usualLabel, limitLabel, ...rest }: TrackProps) {
  const walked = useRun<HTMLSpanElement>([{ clipPath: "inset(-10px 100% -10px 0)" }, { clipPath: "inset(-10px 0 -10px 0)" }], limit, since, until);
  const walker = useRun<HTMLSpanElement>([{ left: "0%" }, { left: "100%" }], limit, since, until);
  const notch = usual === undefined ? 100 : Math.min(100, (usual / limit) * 100);
  return (
    <span {...rest} className="he-track" style={{ "--he-notch": `${notch}%` } as CSSProperties}>
      <span ref={walked} className="he-track-walked" />
      {usual !== undefined && <i />}
      <span ref={walker} className="he-track-walker" />
      {usualLabel && <small data-at={notch > 50 ? "before" : "after"}>{usualLabel}</small>}
      {limitLabel && (!usualLabel || notch <= 50) && <small data-at="end">{limitLabel}</small>}
    </span>
  );
}
