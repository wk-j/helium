import { afterEach, expect, mock, test } from "bun:test";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, type SyntheticEvent, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArrowLink, Block, Button, ButtonLink, Card, Checks, CopyButton, Crumbs, Dialog, Field, FileView, Fold, Folds, Helium, Highlight, Hit, Input, type LinkProps, List, LiveStatus, Log, More, Outcome, Pager, Picker, ResultGroup, Row, RowGroup, SearchBox, SearchField, Segments, SummaryCard, SystemMap, Tab, TextArea, View } from "../src/index.ts";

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
      <Pager label="Runs" previous={{ to: "/h" }} next={{ to: "/i" }}>
        2 of 3
      </Pager>
      <Crumbs of={[{ name: "j", to: "/j" }, { name: "here" }]} />
      <SystemMap label="Map" nodes={[{ key: "k", name: "k", to: "/k", checks: [{ key: "l", tone: "pass", name: "l", to: "/l" }] }]} edges={[]} />
      <Tab to="/m" name="m" />
    </Helium>,
  );
  expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m"].map((path) => `/app/${path}`));
});

test("the status that leads to the open page says so", () => {
  const status = (current: boolean) => <LiveStatus state="live" to="/live" current={current} children="Live" />;
  const { rerender } = render(status(true));
  expect(screen.getByRole("link").getAttribute("aria-current")).toBe("page");
  rerender(status(false));
  expect(screen.getByRole("link").hasAttribute("aria-current")).toBe(false);
});

test("a busy button keeps the focus, and its form is not sent twice", async () => {
  const user = userEvent.setup();
  const onSubmit = mock((event: SyntheticEvent) => event.preventDefault());
  const onClick = mock();
  const form = (busy: boolean) => (
    <form onSubmit={onSubmit}>
      <input aria-label="Name" />
      <Button type="submit" busy={busy} onClick={onClick}>
        Save
      </Button>
      <Outcome>{!busy && "Saved"}</Outcome>
    </form>
  );
  const { rerender } = render(form(true));
  const said = screen.getByRole("status");
  expect(said.textContent).toBe("");
  const button = screen.getByRole("button", { name: "Save" });
  await user.click(button);
  await user.type(screen.getByLabelText("Name"), "x{Enter}");
  button.focus();
  expect([onSubmit.mock.calls.length, onClick.mock.calls.length, document.activeElement === button]).toEqual([0, 0, true]);
  rerender(form(false));
  expect([screen.getByRole("status") === said, said.textContent]).toEqual([true, "Saved"]); // the same element, or it is not read out
  await user.click(button);
  expect([onSubmit.mock.calls.length, onClick.mock.calls.length]).toEqual([1, 1]);
});

test("the end of a list asks for more when it comes near, again when that was not enough, and not while it waits", () => {
  const real = globalThis.IntersectionObserver;
  const watching = new Set<() => void>();
  globalThis.IntersectionObserver = class {
    come: () => void;
    constructor(seen: (entries: { isIntersecting: boolean }[]) => void) {
      this.come = () => seen([{ isIntersecting: true }]);
    }
    observe() {
      watching.add(this.come);
    }
    disconnect() {
      watching.delete(this.come);
    }
  } as unknown as typeof IntersectionObserver;
  try {
    const onMore = mock();
    const more = (props: { busy?: boolean; auto?: boolean }) => (
      <More onMore={onMore} {...props}>
        Show more
      </More>
    );
    const comes = () => [...watching].forEach((come) => come());
    const { rerender } = render(more({ auto: true }));
    comes();
    comes();
    expect(onMore).toHaveBeenCalledTimes(1);
    rerender(more({ auto: true, busy: true }));
    comes();
    fireEvent.click(screen.getByRole("button"));
    expect(onMore).toHaveBeenCalledTimes(1);
    rerender(more({ auto: true }));
    comes();
    expect(onMore).toHaveBeenCalledTimes(2);
    rerender(more({}));
    comes();
    expect(onMore).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button"));
    expect(onMore).toHaveBeenCalledTimes(3);
  } finally {
    globalThis.IntersectionObserver = real;
  }
});

test("a picker finds by every word in the name or below it, and Enter takes the first without sending the form", async () => {
  const user = userEvent.setup();
  const [onChange, onSubmit] = [mock(), mock((event: SyntheticEvent) => event.preventDefault())];
  const hide = mock();
  const options = [
    { value: "77", name: "Totals with several discounts", sub: "15 Jan" },
    { value: "75", name: "Refunds in parts", sub: "12 Jan" },
    { value: "71", name: "Refunds by mail", sub: "9 Jan" },
    ...["Cart", "Search", "Login", "Stock", "Coupons"].map((name, i) => ({ value: String(60 - i), name, sub: `${20 - i} Dec` })),
  ];
  const { container } = render(
    <form onSubmit={onSubmit}>
      <Picker label="Before" value="77" onChange={onChange} options={options} none="No such run" />
    </form>,
  );
  expect(text(screen.getByRole("button"))).toBe("Before Totals with several discounts");
  const menu = container.querySelector<HTMLElement>("[popover]")!;
  menu.hidePopover = hide;
  // The browser opens it, which there is none of here.
  for (const type of ["beforetoggle", "toggle"]) fireEvent(menu, Object.assign(new Event(type), { newState: "open" }));
  const field = screen.getByRole("searchbox", { hidden: true });
  expect(document.activeElement).toBe(field);
  const found = () => [...menu.querySelectorAll(".he-menu-item")].map((item) => text(item.querySelector(".he-row-name")!));
  await user.keyboard("{Enter}");
  expect([onChange.mock.calls.length, found().length]).toEqual([0, 8]);
  await user.type(field, "jan refunds");
  expect(found()).toEqual(["Refunds in parts", "Refunds by mail"]);
  await user.type(field, " zzz");
  expect(text(menu.querySelector("p")!)).toBe("No such run");
  await user.clear(field);
  await user.type(field, "9 jan{Enter}");
  expect([onChange.mock.calls, hide.mock.calls.length, onSubmit.mock.calls.length]).toEqual([[["71"]], 1, 0]);
  // Only the menu closes, and not also the dialog it may be in.
  expect([fireEvent.keyDown(field, { key: "Escape" }), hide.mock.calls.length]).toEqual([false, 2]);
});

test("a log stays at its end until one scrolls up, and then counts what came since", async () => {
  const user = userEvent.setup();
  const log = (from: number, to: number, live = true) => <Log title="Output" live={live} lines={Array.from({ length: to - from }, (_, i) => ({ key: from + i, text: `line ${from + i}` }))} />;
  const { rerender } = render(log(0, 3));
  const box = screen.getByRole("region", { name: "Output" });
  let height = 300;
  Object.defineProperties(box, { scrollHeight: { get: () => height }, clientHeight: { value: 100 } });
  height = 400;
  rerender(log(0, 4));
  expect([box.scrollTop, screen.queryByRole("button")]).toEqual([400, null]);

  box.scrollTop = 50;
  fireEvent.scroll(box);
  height = 600;
  rerender(log(0, 6));
  expect([box.scrollTop, screen.getByRole("button").textContent]).toEqual([50, "2 new lines"]);
  rerender(log(5, 9)); // those seen last are no longer kept
  expect(screen.getByRole("button").textContent).toBe("4 new lines");
  await user.click(screen.getByRole("button"));
  expect([box.scrollTop, document.activeElement === box, screen.queryByRole("button")]).toEqual([600, true, null]);

  box.scrollTop = 50;
  fireEvent.scroll(box);
  expect(screen.getByRole("button").textContent).toBe("To the end");
  rerender(log(5, 9, false));
  expect(screen.queryByRole("button")).toBeNull();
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

test("what a fold holds is there only while it is open, and keeps its own keys", async () => {
  const user = userEvent.setup();
  render(
    <Folds label="Requests">
      <Fold name="one" open>
        <input aria-label="Reason" />
      </Fold>
      <Fold name="two">second</Fold>
    </Folds>,
  );
  const [one, two] = [screen.getByRole("button", { name: "one" }), screen.getByRole("button", { name: "two" })];
  expect(screen.queryByText("second")).toBeNull();
  const reason = screen.getByLabelText("Reason");
  reason.focus();
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(reason);
  one.focus();
  await user.keyboard("{ArrowDown}{Enter}");
  expect(document.activeElement).toBe(two);
  expect([two.getAttribute("aria-expanded"), screen.queryByText("second") !== null]).toEqual(["true", true]);
  await user.click(one);
  expect(screen.queryByLabelText("Reason")).toBeNull();
});

test("with onToggle the app says what is open, also when it has other reasons", async () => {
  const user = userEvent.setup();
  const onToggle = mock();
  const fold = (open: boolean) => (
    <List label="Endpoints">
      <Fold name="orders" open={open} onToggle={onToggle}>
        <ul>
          <Row to="#1" name="GET /orders" />
        </ul>
      </Fold>
    </List>
  );
  const { rerender } = render(fold(false));
  await user.click(screen.getByRole("button", { name: "orders" }));
  expect(onToggle).toHaveBeenCalledWith(true);
  expect(screen.queryByRole("link")).toBeNull();
  rerender(fold(true));
  await user.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(screen.getByRole("link"));
});

test("a pager stops at its ends without losing the focus", async () => {
  const user = userEvent.setup();
  function Example() {
    const [at, setAt] = useState(1);
    return (
      <Pager label="Failures" previous={at > 1 ? { onClick: () => setAt(at - 1) } : undefined} next={{ label: "Next failure", onClick: at < 3 ? () => setAt(at + 1) : undefined }}>
        {at} of 3
      </Pager>
    );
  }
  render(<Example />);
  expect(screen.getByRole("button", { name: "Previous" }).getAttribute("aria-disabled")).toBe("true");
  const next = screen.getByRole("button", { name: "Next failure" });
  next.focus();
  await user.keyboard("{Enter}{Enter}{Enter}{Enter}");
  expect(screen.getByText("3 of 3")).toBeDefined();
  expect([document.activeElement === next, next.getAttribute("aria-disabled")]).toEqual([true, "true"]);
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect([screen.getByText("2 of 3") !== null, next.getAttribute("aria-disabled")]).toEqual([true, null]);
});

test("a text has a number for each line, and none when it is a single one", () => {
  const numbers = (of: string) => render(<FileView name="a.txt" kind="text" text={of} />).container.querySelector(".he-file-numbers")?.textContent;
  expect(["a\nb", "a\nb\n", "a\n\n", "\n\nc", "a", "a\n"].map(numbers)).toEqual(["1\n2", "1\n2", "1\n2", "1\n2\n3", undefined, undefined]);
});

test("a file is shown as what it is, and its links do not go through the router", () => {
  const Routed = ({ href, ...rest }: LinkProps) => <a {...rest} href={`/app${href}`} />;
  // Not put into the page, where the iframes would be loaded.
  const shown = (file: ReactNode) => {
    const box = document.createElement("div");
    box.innerHTML = renderToStaticMarkup(<Helium link={Routed}>{file}</Helium>);
    return box;
  };

  // Made by somebody else: no script of it may run, and it may not reach the app.
  const page = shown(<FileView name="report.html" kind="page" src="/files/1" />);
  expect(page.querySelector("iframe")!.getAttribute("sandbox")).toBe("");
  expect([...page.querySelectorAll("a")].map((a) => [a.getAttribute("href"), a.getAttribute("download")])).toEqual([["/files/1", null], ["/files/1", "report.html"]]);
  // Browsers show no PDF in a sandbox.
  expect(shown(<FileView name="a.pdf" kind="pdf" src="/files/2" />).querySelector("iframe")!.hasAttribute("sandbox")).toBe(false);
  expect(shown(<FileView name="a.webm" kind="video" src="/files/3" />).querySelector("video")!.controls).toBe(true);
  expect(shown(<FileView name="a.png" kind="image" src="/files/4" />).querySelector("img")!.alt).toBe("a.png");

  expect(text(shown(<FileView name="a.txt" kind="text" text="" />))).toBe("a.txtIt is empty.");
  expect(text(shown(<FileView name="a.zip" kind="other" />))).toBe("a.zipIt cannot be shown here.");
  expect(text(shown(<FileView name="a.md" kind="text" text="# Plan" cut="The first 6 bytes" children={<h3>Plan</h3>} />))).toBe("a.mdPlanThe first 6 bytes");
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
