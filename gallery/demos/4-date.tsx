import { Actions, DatePicker, type DayMark } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "DatePicker", note: "Mostly it is one of the next days, so these are there to be pressed. Marks say what else is on a day. A field takes any other date." };

const others: Record<string, DayMark[]> = {
  "2027-01-04": [{ key: 1, title: "Refunds in parts", hue: 1 }],
  "2027-01-06": [
    { key: 2, title: "The receipt by mail", hue: 2 },
    { key: 3, title: "Coupons for one customer", hue: 3 },
  ],
};

export default function Demo() {
  const [due, setDue] = useState("2027-01-06");
  const [until, setUntil] = useState("2026-12-24");
  return (
    <Actions>
      <DatePicker label="Due" value={due} onChange={setDue} today="2026-12-28" marks={(day) => others[day] ?? []} none="No due date" />
      <DatePicker label="Waived until" value={until} onChange={setUntil} today="2026-12-28" min="2026-12-28" required tone={until < "2026-12-28" ? "fail" : undefined} />
    </Actions>
  );
}
