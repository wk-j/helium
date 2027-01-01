import { Face, Highlight, Hit, ResultGroup, SearchBox } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "overlays", title: "SearchBox", note: "What was found lies over the page. The arrow keys go through it, and Escape closes it. Try “total”." };

const checks = ["Totals with several discounts", "Total of an empty cart is zero", "Refund gives back the whole amount"];

export default function Demo() {
  const [query, setQuery] = useState("");
  const found = checks.filter((check) => check.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <SearchBox value={query} onChange={setQuery}>
      {found.length ? (
        <ResultGroup title="Checks" count={found.length}>
          {found.map((check) => (
            <Hit key={check} to="#/overlays" face={<Face name={check} />} name={<Highlight text={check} query={query} />} sub="Shop · 24 Dec" side="passed" tone="pass" />
          ))}
        </ResultGroup>
      ) : (
        <p>Nothing has “{query}” in it.</p>
      )}
    </SearchBox>
  );
}
