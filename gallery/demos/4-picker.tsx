import { Actions, type Option, Picker } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "overlays", title: "Picker", note: "Select as a small button in a line of others, with its label on it. What is typed narrows the options down, and Enter takes the first." };

const titles = ["Totals with several discounts", "Refunds in parts", "The receipt by mail", "Stock is kept for ten minutes", "Coupons for one customer"];
const runs = Array.from({ length: 40 }, (_, i): Option => ({
  value: String(77 - i),
  name: titles[i % titles.length]!,
  sub: `#${77 - i} · ${i < 15 ? `${15 - i} Jan` : `${46 - i} Dec`}`,
  ...(i % 3 ? {} : { side: "2 failed", tone: "fail" }),
}));

export default function Demo() {
  const [before, setBefore] = useState("75");
  const [after, setAfter] = useState("77");
  return (
    <Actions>
      <Picker label="Before" value={before} onChange={setBefore} options={runs} filter="Find a run" none="No run has this in its title or number." />
      <Picker label="After" value={after} onChange={setAfter} options={runs} filter="Find a run" none="No run has this in its title or number." />
    </Actions>
  );
}
