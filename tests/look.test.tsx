import { afterEach, expect, test } from "bun:test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LookChoices } from "../src/index.ts";

const root = document.documentElement;
const script = await Bun.file(new URL("../src/static/look.js", import.meta.url)).text();
/** What happens when a page is opened. */
function load(key?: string) {
  Object.defineProperty(document, "currentScript", { value: { dataset: { key } }, configurable: true });
  new Function(script)();
}

/** The page hears of a choice by what it changed on the document, a moment later. */
async function choose(name: string) {
  const choice = screen.getByLabelText<HTMLInputElement>(name);
  await userEvent.click(choice);
  await waitFor(() => expect(choice.checked).toBe(true));
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  for (const name of ["look", "theme", "mode"]) delete root.dataset[name];
});

test("a choice is there when the page is opened again, and only in its own app", async () => {
  load("ledger");
  render(<LookChoices />);
  await choose("moss");
  await choose("dark");
  expect([root.dataset.theme, root.dataset.mode]).toEqual(["moss", "dark"]);

  cleanup();
  load("another");
  expect([root.dataset.theme, root.dataset.mode]).toEqual([undefined, undefined]);
  load("ledger");
  expect([root.dataset.theme, root.dataset.mode]).toEqual(["moss", "dark"]);
});

test("going back to the first choice leaves nothing behind", async () => {
  load("ledger");
  render(<LookChoices />);
  await choose("plum");
  await choose("argon");
  expect(root.dataset.theme).toBeUndefined();
  expect(localStorage.length).toBe(0);
});
