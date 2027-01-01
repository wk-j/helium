import { HandOver, NothingToHandOver } from "@wk-j/helium";

export const about = { group: "actions", title: "The large button", note: "A page has one main thing to do, and its lines lead there. Where an agent does the work, it copies what the agent needs to know." };

export default function Demo() {
  return (
    <div className="demo-wide">
      <HandOver text="Close what is left in the run “Checkout on staging”…" note="3 left, with proof" />
      <NothingToHandOver note="all 12 checks passed" />
      <NothingToHandOver title="It is up to a person" note="2 checks need a look" icon="person" tone="blocked" />
    </div>
  );
}
