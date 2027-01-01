import { Change, Coil, History, TrendBars } from "@wk-j/helium";

export const about = { group: "lines", title: "Change, History, TrendBars and Coil", note: "Every line says something: what it was and is, how it was each time, and how many requests are wound up in one place." };

const pass = { tone: "pass", label: "passed" } as const;
const fail = { tone: "fail", label: "failed" } as const;

export default function Demo() {
  return (
    <>
      <div className="demo-changes">
        <Change before={pass} after={fail} />
        <Change before={fail} after={pass} />
        <Change after={{ tone: "soft", label: "pending" }} />
        <Change before={pass} />
      </div>
      <History label="Earlier runs" of={(["pass", "pass", "fail", "blocked", "fail"] as const).map((tone, i) => ({ key: String(i), tone, title: `Run ${i + 1}: ${tone}` }))} />
      <div className="demo-row">
        <TrendBars of={[..."ppppppqppfppqpppffpp...ppp"].map((c) => (c === "p" ? "pass" : c === "q" ? "quiet" : c === "f" ? "fail" : "soft"))} />
        <Coil of={3} />
        <Coil of={40} />
        <Coil of={2000} />
      </div>
    </>
  );
}
