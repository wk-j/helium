import { ArrowLink, Checks, Block, Face, Facts, HandOver, ListAndPage, Pill, Row, RowGroup, Segments } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "lists", title: "ListAndPage", note: "The chosen row has the colour of what it opened and runs into it, so both are one shape. Where there is no room for both, one takes the place of the other.", wide: true };

const left = [
  { key: "checkout-totals", name: "Totals with several discounts", state: "failed", tone: "fail" },
  { key: "refund-twice", name: "A second refund is refused", state: "blocked", tone: "blocked" },
] as const;
const passed = [
  { key: "empty-cart", name: "Total of an empty cart is zero", time: "12 ms" },
  { key: "currency", name: "Amounts keep their currency", time: "204 ms" },
  { key: "receipt", name: "The receipt has every line", time: "1.2 s" },
];

export default function Demo() {
  const [chosen, setChosen] = useState<string>();
  const [shown, setShown] = useState("all");
  const open = chosen ?? left[0].key;
  const check = left.find((c) => c.key === open);
  return (
    <ListAndPage
      label="Checks"
      picked={chosen !== undefined}
      back={
        <ArrowLink to="#/lists" back onClick={() => setChosen(undefined)}>
          All checks
        </ArrowLink>
      }
      tools={<Segments label="Show" value={shown} onChange={setShown} choices={[{ value: "all", label: "All", count: 5 }, { value: "left", label: "Left", count: 2 }]} />}
      list={
        <>
          <RowGroup title="Stops the gate">
            {left.map(({ key, name, state, tone }) => (
              <Row key={key} onClick={() => setChosen(key)} current={key === open} face={<Face name={key} tone={tone} />} name={name} sub={key} side={state} tone={tone} />
            ))}
          </RowGroup>
          {shown === "all" && (
            <RowGroup title="Passed" note="128 tests, 0 skipped">
              {passed.map(({ key, name, time }) => (
                <Row key={key} onClick={() => setChosen(key)} current={key === open} face={<Face name={key} size={22} />} name={name} side={time} />
              ))}
            </RowGroup>
          )}
        </>
      }
      foot={<HandOver text="…" note="1 of the 2 left, one needs a person" />}
    >
      <header>
        <h2>{check?.name ?? passed.find((c) => c.key === open)?.name}</h2>
        <Facts>
          <Pill tone={check?.tone ?? "pass"}>{check?.state ?? "passed"}</Pill>
          <code>{open}</code>
        </Facts>
      </header>
      <Block>
        <Checks checks={[{ name: "status", passed: !check, expected: "201", got: check ? "500" : "201" }, { name: "body.total", passed: true, got: "128.40" }, { name: "body.currency", passed: true, got: "THB" }]} />
      </Block>
    </ListAndPage>
  );
}
