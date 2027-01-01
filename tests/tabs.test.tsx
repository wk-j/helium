import { afterEach, beforeEach, expect, test } from "bun:test";
import { fireEvent, render } from "@testing-library/react";
import { Tabs } from "../src/index.ts";
import { countThatFit } from "../src/tabs.tsx";

test("as many tabs are shown as there is room for", () => {
  const five = [100, 100, 100, 100, 100];
  // The chosen one, the room, and how many others there are beside it.
  const cases: [number, number, number][] = [
    [0, 500, 4], // all, and the menu needs no room
    [0, 499, 3], // one less is not enough for its button
    [0, 479, 2],
    [4, 480, 3], // the last one is chosen: the first ones stay
    [4, 180, 0],
    [4, 60, 0], // not even room for the chosen one
    [-1, 500, 5], // none of them is open
    [-1, 499, 4],
  ];
  expect(cases.map(([chosen, room]) => countThatFit(five, chosen, room, 80))).toEqual(cases.map(([, , count]) => count));
  // None after one that did not fit, so that what is in the menu stands together.
  expect(countThatFit([50, 200, 50, 50], 0, 230, 80)).toBe(0);
  expect(countThatFit([], -1, 0, 80)).toBe(0);
});

// There is no layout here, so each part says how wide it is: a tab 96, the button of the menu 76, and what comes last 38.
const real = Element.prototype.getBoundingClientRect;
let room = 0;
beforeEach(() => {
  Element.prototype.getBoundingClientRect = function () {
    return new DOMRect(0, 0, this.matches("nav") ? room : this.matches(".he-tab") ? 96 : this.matches(".he-menu-button") ? 76 : 38, 40);
  };
});
afterEach(() => {
  Element.prototype.getBoundingClientRect = real;
});

test("the open tab is always there, and each of the others is either a tab or in the menu", () => {
  const names = ["All", "Shop", "Mail", "Billing", "Search", "Docs"];
  const tabs = (open: string) => <Tabs label="Projects" of={names.map((name) => ({ to: `#/${name}`, name, current: name === open, "data-testid": name }))} />;
  const { container, rerender } = render(tabs("Docs"));
  const nav = container.querySelector("nav")!;
  const shown = () => [...nav.querySelectorAll(".he-tab[data-testid]")].map((tab) => tab.getAttribute("data-testid"));
  const inMenu = () => [...nav.querySelectorAll(".he-menu-item[data-testid]")].map((item) => item.getAttribute("data-testid"));
  const more = () => nav.querySelector<HTMLElement>(".he-menu-button")!;
  expect([shown(), inMenu()]).toEqual([["Docs"], []]); // no room at all

  room = 4 * 100 + 80 + 38;
  rerender(tabs("Billing"));
  expect([shown(), more().textContent]).toEqual([["All", "Shop", "Mail", "Billing"], "2 more"]);
  fireEvent(nav.querySelector("[popover]")!, Object.assign(new Event("beforetoggle"), { newState: "open" }));
  expect(inMenu()).toEqual(["Search", "Docs"]);

  rerender(tabs("Docs"));
  expect([shown(), inMenu(), nav.dataset.first]).toEqual([["All", "Shop", "Mail", "Docs"], ["Billing", "Search"], undefined]);
  rerender(tabs("All"));
  expect([shown(), nav.dataset.first]).toEqual([["All", "Shop", "Mail", "Billing"], "true"]);

  room = 6 * 100 + 38;
  rerender(tabs("Shop"));
  expect([shown(), inMenu(), more().hasAttribute("data-out")]).toEqual([names, [], true]);
});
