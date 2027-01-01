import { afterAll, expect, test } from "bun:test";
import { placeClock } from "../src/place.ts";

const zone = process.env.TZ;
afterAll(() => {
  process.env.TZ = zone;
});
const at = (d: number, h = 0) => new Date(2027, 0, d, h);

test("what holds past now is drawn in two parts that meet there, and what ended in one", () => {
  const { now, rows } = placeClock({
    now: at(10),
    rows: [{ spans: [{ from: at(8), to: at(12), tone: "pass" }] }, { spans: [{ from: at(1), to: at(3), tone: "pass" }] }],
  });
  const [held, ahead] = rows[0]!.lines;
  expect([held!.ahead, ahead!.ahead]).toEqual([false, true]);
  expect(held!.x + held!.width).toBeCloseTo(now, 1);
  expect(ahead!.x).toBe(now);
  expect(ahead!.x + ahead!.width).toBeCloseTo(100, 1);
  expect(rows[1]!.lines).toHaveLength(1);
});

test("without an end, what holds goes on past now, and what is open stops there", () => {
  const clock = placeClock({ now: at(10), rows: [{ spans: [{ from: at(2), tone: "pass" }] }, { spans: [{ from: at(2), tone: "blocked", open: true }] }] });
  expect(clock.now).toBeLessThan(100);
  expect(clock.rows[0]!.lines.at(-1)).toMatchObject({ ahead: true });
  const [open] = clock.rows[1]!.lines;
  expect(open!.x + open!.width).toBeCloseTo(clock.now, 1);
});

test.each([
  ["a few minutes", new Date(2027, 0, 10, 9, 30), new Date(2027, 0, 10, 9, 34)],
  ["two weeks", at(1), at(15, 9)],
  ["eleven years", new Date(2016, 0, 1), at(10)],
])("a clock of %s has a few marks at equal distances, and none of them lies on now", (_, from, now) => {
  const { ticks, now: nowX } = placeClock({ now, rows: [{ spans: [{ from, to: now, tone: "pass" }] }] });
  const wide = ticks.filter((tick) => tick.wide).map((tick) => tick.x);
  expect(wide.length).toBeWithin(1, 9);
  const gaps = wide.slice(1).map((x, i) => x - wide[i]!);
  for (const gap of gaps) expect(Math.abs(gap - gaps[0]!)).toBeLessThan(0.5);
  for (const x of wide) expect(Math.abs(x - nowX)).toBeGreaterThan(3);
});

test("the days begin at midnight also after the clocks were changed", () => {
  process.env.TZ = "America/New_York";
  const day = (d: number) => new Date(2027, 2, d); // the clocks go forward on 14 March
  const { ticks } = placeClock({ now: new Date(2027, 2, 17, 12), rows: [{ spans: [{ from: day(12), to: day(17), tone: "pass" }], beads: [{ at: day(15), tone: "pass", title: "" }, { at: day(16), tone: "pass", title: "" }] }] });
  const { rows } = placeClock({ now: new Date(2027, 2, 17, 12), rows: [{ spans: [{ from: day(12), to: day(17), tone: "pass" }], beads: [{ at: day(15), tone: "pass", title: "" }, { at: day(16), tone: "pass", title: "" }] }] });
  expect(ticks.map((t) => t.text)).toEqual(["12 Mar", "13", "14", "15", "16", "17"]);
  expect([ticks[3]!.x, ticks[4]!.x]).toEqual(rows[0]!.beads.map((bead) => bead.x));
});

test("words that would lie on each other give way to the later ones", () => {
  const label = "good for 72 hours, until Sunday";
  const { rows } = placeClock({
    now: at(20),
    rows: [{ spans: [{ from: at(5), to: at(6), tone: "pass", label: "an older one" }, { from: at(6), to: at(9), tone: "pass", label }] }],
  });
  expect(rows[0]!.labels.filter((l) => l.wide).map((l) => l.text)).toEqual([label]);
});
