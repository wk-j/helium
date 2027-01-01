import { Sparkline, Table } from "@wk-j/helium";

export const about = { group: "evidence", title: "Table and Sparkline", note: "Numbers stand at the right, so they can be compared. Only a change that is better or worse has a colour.", wide: true };

const metrics = [
  { name: "tests.passed", latest: "931", change: "+24", better: true, values: [820, 640, 860, 905, 760, 770, 770, 905, 931] },
  { name: "tests.duration", latest: "16.5 s", change: "+6.8 s", better: false, values: [4, 3, 44, 9, 5, 5, 6, 9, 16] },
  { name: "tests.failed", latest: "0", change: "0", values: [0, 0, 0] },
];

export default function Demo() {
  return (
    <Table
      label="Reported metrics"
      rows={metrics}
      keyOf={(m) => m.name}
      columns={[
        { key: "name", label: "Metric", cell: (m) => m.name },
        { key: "line", label: "Last 9 runs", wide: true, cell: (m) => <Sparkline values={m.values} /> },
        { key: "latest", label: "Latest", number: true, cell: (m) => <strong>{m.latest}</strong> },
        { key: "change", label: "Change", number: true, cell: (m) => m.change, tone: (m) => (m.better === undefined ? undefined : m.better ? "pass" : "fail") },
      ]}
    />
  );
}
