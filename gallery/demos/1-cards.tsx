import { Cards, Faces, SummaryCard } from "@wk-j/helium";

export const about = { group: "surfaces", title: "Cards", note: "A card sums one thing up: how it is at the right of its name, its latest below, who is left at the bottom." };

export default function Demo() {
  return (
    <Cards label="Projects">
      <SummaryCard
        to="#/surfaces"
        name="Shop"
        state="2 failed"
        tone="fail"
        latest="#77 Totals with several discounts"
        sub="29 Dec · 16 runs · 4 left in older runs"
        faces={<Faces of={[{ name: "totals", tone: "fail" }, { name: "refunds", tone: "fail" }]} size={30} />}
        note="release good until 16:22"
      />
      <SummaryCard to="#/surfaces" name="Mail" state="3 blocked" tone="blocked" latest="Delivery through the new provider" sub="2 Dec · 4 runs" faces={<Faces of={["queue", "bounce", "spf"].map((name) => ({ name, tone: "blocked" as const }))} size={30} />} note="gate failed" noteTone="fail" />
    </Cards>
  );
}
