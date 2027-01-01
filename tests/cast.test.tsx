import { expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { Cast, castOf, Face, kindNames } from "../src/index.ts";

const names = Array.from({ length: 24 }, (_, i) => `service-${i}`);
const look = ({ kind, coat }: { kind: string; coat: number }) => `${kind} ${coat}`;

test("no two names of a cast look alike, and the first eight are different animals", () => {
  const cast = [...castOf(names).values()];
  expect(new Set(cast.map(look)).size).toBe(24);
  expect(new Set(cast.slice(0, 8).map((c) => c.kind)).size).toBe(kindNames.length);
});

test("a name keeps its creature when others are added after it, or come twice", () => {
  const before = castOf(names.slice(0, 5));
  const after = castOf([...names.slice(0, 5), names[2]!, ...names.slice(5)]);
  for (const [name, creature] of before) expect(after.get(name)).toEqual(creature);
});

test("a face goes by its cast, and has one of its own without", () => {
  const shape = (ui: React.ReactNode) => render(ui).container.querySelector("use")!.getAttribute("href");
  const alone = names.map((name) => shape(<Face name={name} />));
  const twins = names.filter((_, i) => alone.indexOf(alone[i]!) !== i);
  const twin = names[alone.indexOf(shape(<Face name={twins[0]!} />))]!;
  const both = render(
    <Cast names={[twin, twins[0]!]}>
      <Face name={twin} tone="fail" />
      <Face name={twins[0]!} tone="fail" />
    </Cast>,
  );
  const [a, b] = [...both.container.querySelectorAll("use")].map((use) => use.getAttribute("href"));
  expect(a).toEndWith("-upset");
  expect(a).not.toBe(b!);
});
