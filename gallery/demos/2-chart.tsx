import { Faces, LineChart } from "@wk-j/helium";

export const about = { group: "time", title: "LineChart", note: "How a share went. Each part of the line has the colour of what it leads to.", wide: true };

const runs = [
  [50, "soft", "#45", "4 Dec"],
  [100, "pass", "#49", "8 Dec"],
  [75, "fail", "#51", "9 Dec"],
  [91.7, "blocked", "#60", "15 Dec"],
  [100, "pass", "#61", "18 Dec"],
  [100, "pass", "#65", "19 Dec"],
  [81.8, "fail", "#72", "23 Dec"],
  [83.3, "fail", "#75", "26 Dec"],
  [60, "fail", "#77", "29 Dec"],
] as const;

export default function Demo() {
  return (
    <LineChart
      label="How much of each run passed"
      points={runs.map(([value, tone, label, note]) => ({
        key: label,
        value,
        tone,
        label,
        note,
        to: "#/time",
        below: value < 100 && <Faces of={["totals", "refunds"].map((name) => ({ name: `${name}${label}`, tone: tone === "blocked" ? "blocked" : "fail" }))} most={2} />,
      }))}
    />
  );
}
