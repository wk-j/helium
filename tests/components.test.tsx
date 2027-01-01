import { afterEach, expect, mock, test } from "bun:test";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, useState } from "react";
import { ArrowLink, Block, Button, ButtonLink, Card, Checks, CopyButton, Dialog, Field, Helium, Highlight, Hit, Input, type LinkProps, List, ResultGroup, Row, RowGroup, SearchBox, SearchField, Segments, SummaryCard, TextArea, View } from "../src/index.ts";

const text = (element: Element) => element.textContent!.replace(/\s+/g, " ").trim();

test("everything that leads somewhere goes through the link of the router", () => {
  const Routed = ({ href, ...rest }: LinkProps) => <a {...rest} href={`/app${href}`} />;
  render(
    <Helium link={Routed}>
      <ArrowLink to="/a">a</ArrowLink>
      <ButtonLink to="/b">b</ButtonLink>
      <Card to="/c">c</Card>
      <SummaryCard to="/d" name="d" />
      <View to="/e">e</View>
      <Hit to="/f" name="f" />
      <Row to="/g" name="g" />
    </Helium>,
  );
  expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["a", "b", "c", "d", "e", "f", "g"].map((path) => `/app/${path}`));
});

test("segments are one stop for the Tab key, and the arrow keys choose", async () => {
  const user = userEvent.setup();
  function Example() {
    const [value, setValue] = useState("all");
    return (
      <>
        <Segments label="Show" value={value} onChange={setValue} choices={[{ value: "all", label: "All" }, { value: "left", label: "Left", count: 3 }, { value: "old", label: "Old", disabled: true }]} />
        <Button>Next</Button>
      </>
    );
  }
  render(<Example />);
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole<HTMLInputElement>("radio", { name: "Left 3" }).checked).toBe(true);
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Next" }));
});

test("a field names its control, and says what is wrong with it", () => {
  const field = (error?: string) => (
    <Field label="Slug" hint="Part of every address" error={error}>
      <Input defaultValue="x" />
    </Field>
  );
  const { rerender } = render(field());
  const input = screen.getByLabelText("Slug");
  const said = () => document.getElementById(input.getAttribute("aria-describedby")!)!.textContent;
  expect([said(), input.getAttribute("aria-invalid")]).toEqual(["Part of every address", null]);
  rerender(field("Only small letters"));
  expect([said(), input.getAttribute("aria-invalid")]).toEqual(["Only small letters", "true"]);
});

test("checks tell what failed in full, and count the rest", () => {
  const { container } = render(
    <Block>
      <Checks checks={[{ name: "status", passed: false, expected: "201", got: "500" }, { name: "total", passed: true, expected: "1", got: "1" }, { name: "currency", passed: true, got: "THB" }]} />
    </Block>,
  );
  expect(text(container.querySelector('[data-tone="fail"]')!)).toBe("statusexpected 201got 500");
  const rest = container.querySelector("details")!;
  expect(text(rest.querySelector("summary")!)).toBe("2 other checks passed");
  expect(rest.open).toBe(false);
  expect(text(rest.querySelector("ul")!)).not.toContain("expected");
});

test("a falsy value that was found is still said", () => {
  render(<Checks checks={[{ name: "count", passed: false, expected: 1, got: 0 }]} />);
  expect(text(screen.getByRole("listitem"))).toBe("countexpected 1got 0");
});

test("the arrow keys go through the rows of all groups, and stop at the ends", async () => {
  const user = userEvent.setup();
  render(
    <List label="Checks">
      <RowGroup title="Left">
        <Row to="#1" name="one" current />
      </RowGroup>
      <RowGroup title="Passed">
        <Row to="#2" name="two" />
        <Row onClick={() => {}} name="three" />
      </RowGroup>
    </List>,
  );
  screen.getByText("one").closest("a")!.focus();
  await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
  expect(text(document.activeElement!)).toBe("three");
  await user.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
  expect(text(document.activeElement!)).toBe("one");
  expect(screen.getByText("one").closest("a")!.getAttribute("aria-current")).toBe("page");
});

test("/ goes to the search, but not while something is typed elsewhere", async () => {
  const user = userEvent.setup();
  render(
    <>
      <SearchField label="Search" value="" onChange={() => {}} slash />
      <TextArea aria-label="Reason" />
    </>,
  );
  const reason = screen.getByLabelText<HTMLTextAreaElement>("Reason");
  await user.type(reason, "a/b");
  expect(reason.value).toBe("a/b");
  reason.blur();
  await user.keyboard("/");
  expect(document.activeElement).toBe(screen.getByLabelText("Search"));
  expect(screen.getByLabelText<HTMLInputElement>("Search").value).toBe("");
});

function Search({ onHit }: { onHit?: () => void }): ReactNode {
  const [query, setQuery] = useState("");
  return (
    <>
      <SearchBox value={query} onChange={setQuery}>
        <ResultGroup title="Checks" count={1}>
          <Hit to="#found" name={<Highlight text="Total (c++)" query={query} />} />
        </ResultGroup>
      </SearchBox>
      <button type="button" onFocus={onHit}>
        elsewhere
      </button>
    </>
  );
}

test("what was found is reached by keys, and goes away when it is chosen, left, or with Escape", async () => {
  const user = userEvent.setup();
  render(<Search />);
  const field = screen.getByLabelText<HTMLInputElement>("Search");
  const found = () => screen.queryByRole("link");

  await user.type(field, "total");
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(found());
  await user.keyboard("{Enter}");
  expect([found(), field.value]).toEqual([null, ""]);

  await user.type(field, "total");
  await user.keyboard("{Escape}");
  expect([found(), field.value]).toEqual([null, ""]);

  await user.type(field, "total");
  await user.click(screen.getByText("elsewhere"));
  expect([found(), field.value]).toEqual([null, "total"]);
});

test("what was found stays when the whole window loses the focus", async () => {
  const user = userEvent.setup();
  render(<Search />);
  const field = screen.getByLabelText("Search");
  await user.type(field, "total");
  fireEvent.focusOut(field); // and the field stays the active element
  expect(screen.queryByRole("link")).not.toBeNull();
});

test("a query is text, not a pattern, and the longer of two words is marked", () => {
  const marked = (of: string, query: string) => [...render(<Highlight text={of} query={query} />).container.querySelectorAll("mark")].map((m) => m.textContent);
  expect(marked("Total (c++) a.b", "c++ (")).toEqual(["(", "c++"]);
  expect(marked("axb a.b", "a.b")).toEqual(["a.b"]);
  expect(marked("payment", "pay payment")).toEqual(["payment"]);
  expect(marked("ตรวจหน้าที่ซ่อม", "หน้า")).toEqual(["หน้า"]);
  expect(marked("anything", "   ")).toEqual([]);
});

test("a dialog begins at its first field, and Enter submits it", async () => {
  const user = userEvent.setup();
  const onSubmit = mock();
  render(
    <Dialog open onClose={() => {}} onSubmit={onSubmit} title="New project" foot={<Button type="submit">Create</Button>}>
      <Field label="Name">
        <Input />
      </Field>
    </Dialog>,
  );
  const dialog = within(document.querySelector("dialog")!);
  expect(document.activeElement).toBe(dialog.getByLabelText("Name"));
  await user.keyboard("Shop{Enter}");
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

const clipboard = Object.getOwnPropertyDescriptor(Navigator.prototype, "clipboard");
afterEach(() => {
  Reflect.deleteProperty(navigator, "clipboard");
  if (clipboard) Object.defineProperty(Navigator.prototype, "clipboard", clipboard);
});

test("copying says whether it worked, also where there is no clipboard", async () => {
  const user = userEvent.setup();
  const writeText = mock(async () => {});
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  render(<CopyButton text="npm test">Copy</CopyButton>);
  await user.click(screen.getByRole("button"));
  expect(writeText).toHaveBeenCalledWith("npm test");
  expect(await screen.findByText("Copied")).toBeDefined();

  Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }); // as on a page without https
  render(<CopyButton text="x">Copy it</CopyButton>);
  await user.click(screen.getByRole("button", { name: "Copy it" }));
  expect(await screen.findByText("Could not copy")).toBeDefined();
});
