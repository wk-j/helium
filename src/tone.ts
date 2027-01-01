/**
 * What became of something. Everything that can have an outcome takes one, and gets its colours from it: `pass` held,
 * `fail` did not, `blocked` could not be tried, `quiet` is too old or gave no answer, `running` is under way or chosen,
 * and `soft` has no outcome yet.
 */
export type Tone = "pass" | "fail" | "blocked" | "quiet" | "running" | "soft";

const worst: Tone[] = ["fail", "blocked", "quiet", "running", "soft", "pass"];

/** The tone that matters most among several; `pass` when there is none. */
export const worstOf = (tones: Iterable<Tone>): Tone => {
  const all = new Set(tones);
  return worst.find((tone) => all.has(tone)) ?? "pass";
};
