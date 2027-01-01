import { Cast, Face, Faces } from "@wk-j/helium";

export const about = { group: "creatures", title: "Face", note: "What comes up again and again has a creature, so it is found in any list without reading. Its face says how it is: awake, upset, looking away, asleep, or looking up while it is waited for." };

const names = ["orders", "payments", "refunds", "customers", "stock", "mail", "search", "reports", "invoices", "coupons"];

export default function Demo() {
  return (
    <Cast names={names}>
      <div className="demo-faces">
        {(["pass", "fail", "blocked", "quiet", "running"] as const).map((tone, i) => (
          <figure key={tone}>
            <Face name={names[i]!} tone={tone} size={56} ringed />
            <figcaption>{tone}</figcaption>
          </figure>
        ))}
      </div>
      <div className="demo-faces">
        {names.map((name) => (
          <figure key={name}>
            <Face name={name} size={36} />
            <figcaption>{name}</figcaption>
          </figure>
        ))}
      </div>
      <Faces of={names.map((name, i) => ({ name, tone: i < 2 ? "fail" : "pass" }))} most={5} size={30} />
    </Cast>
  );
}
