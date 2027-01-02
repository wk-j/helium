import { expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { animals, Cast, castOf, Face, Helium, monsters, plants, robots } from "../src/index.ts";

const names = Array.from({ length: 24 }, (_, i) => `service-${i}`);
const look = ({ kind, coat }: { kind: string; coat: number }) => `${kind} ${coat}`;

test.each(Object.entries({ animals, monsters, plants, robots }))("no two names of a cast of %s look alike, and the first eight are of different kinds", (_, set) => {
  const cast = [...castOf(names, set).values()];
  expect(new Set(cast.map(look)).size).toBe(24);
  expect(new Set(cast.slice(0, 8).map((c) => c.kind))).toEqual(new Set(set.map(({ kind }) => kind)));
});

test("each face has its shape on the page once, whichever set it is from", () => {
  const page = (app?: typeof robots) => (
    <Helium creatures={app}>
      <Face name="a" />
      <Cast names={["a"]} set={plants}>
        <Face name="a" />
        <Face name="not in the cast" />
      </Cast>
      <Cast names={["a"]} set={plants}>
        <Face name="a" tone="fail" />
      </Cast>
    </Helium>
  );
  const { container, rerender } = render(page());
  const kinds = () => [...container.querySelectorAll("use")].map((use) => use.getAttribute("href")!.split("-")[1]!);
  const isFrom = (set: typeof robots) => (kind: string) => set.some((creature) => creature.kind === kind);
  const shapes = () => [...container.querySelectorAll(".he-creatures g[id]")].map(({ id }) => id);
  const check = (app: typeof robots) => {
    expect([kinds().slice(0, 1).every(isFrom(app)), kinds().slice(1).every(isFrom(plants))]).toEqual([true, true]);
    for (const use of container.querySelectorAll("use")) expect(shapes()).toContain(use.getAttribute("href")!.slice(1));
    expect(shapes().length).toBe(new Set(shapes()).size);
  };
  check(animals);
  rerender(page(robots));
  check(robots);
  rerender(page(plants));
  check(plants);
});

test("no kind is in two sets, as its shape is found by its name", () => {
  const kinds = [animals, monsters, plants, robots].flat().map(({ kind }) => kind);
  expect(new Set(kinds).size).toBe(kinds.length);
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
