import { Clock, HandOver } from "@wk-j/helium";

export const about = { group: "time", title: "Clock", note: "Several things on one scale of time: until when each holds, since when nothing does. What is open leads to the button.", wide: true };

const day = (d: number, h = 0) => new Date(2026, 11, d, h);

export default function Demo() {
  return (
    <Clock
      label="Proofs for build 60f871d6"
      now={day(30, 9)}
      marks={[{ at: day(24, 16), label: "new build 60f871d6" }]}
      rows={[
        {
          key: "checkout",
          name: "checkout",
          note: "4 cases",
          tone: "blocked",
          spans: [
            { from: day(19, 6), to: day(22, 6), tone: "pass", label: "b7379b5c" },
            { from: day(24, 16), to: day(30, 9), tone: "blocked", open: true, label: "never proven for this build" },
          ],
          beads: [{ at: day(19, 6), tone: "pass", title: "Passed on 19 Dec" }],
          state: "missing",
          stateNote: "4 of 4 cases",
          open: true,
        },
        {
          key: "security-scan",
          name: "security-scan",
          note: "3 cases",
          tone: "quiet",
          spans: [
            { from: day(24, 16), to: day(27, 16), tone: "pass", label: "good for 72 h" },
            { from: day(27, 16), to: day(30, 9), tone: "quiet", open: true },
          ],
          beads: [{ at: day(24, 16), tone: "pass", title: "Passed on 24 Dec" }],
          state: "too old",
          stateNote: "since 27 Dec",
          open: true,
        },
        { key: "load", name: "load", note: "1 case", tone: "pass", spans: [{ from: day(28), to: day(31, 12), tone: "pass" }], beads: [{ at: day(28), tone: "pass", title: "Passed on 28 Dec" }], state: "good", stateNote: "until 31 Dec" },
      ]}
      foot={
        <>
          <p>Solid while it is proven, dotted while it is not.</p>
          <HandOver text="…" note="2 commands to run again" />
        </>
      }
    />
  );
}
