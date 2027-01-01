import { expect, mock, test } from "bun:test";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Avatars, Checkbox, List, Menu, MenuGroup, MenuItem, type OptionGroup, Row, SearchField, Select, Switch, View } from "../src/index.ts";

const text = (element: Element) => element.textContent!.replace(/\s+/g, " ").trim();
/** The browser opens it, which there is none of here. */
function open(container: Element) {
  const menu = container.querySelector<HTMLElement>("[popover]")!;
  const hide = mock();
  menu.hidePopover = hide;
  for (const type of ["beforetoggle", "toggle"]) fireEvent(menu, Object.assign(new Event(type), { newState: "open" }));
  return { menu, hide };
}
const focused = () => text(document.activeElement!);
const describes = (element: Element) => text(document.getElementById(element.getAttribute("aria-describedby")!)!);

test("a switch is pressed anywhere on its line, but not before the last change is confirmed", async () => {
  const user = userEvent.setup();
  const onChange = mock();
  const draw = (props: object) => <Switch label="Clean up speech" hint="Leaves out repeated words." on={false} onChange={onChange} {...props} />;
  const { rerender } = render(draw({}));
  const it = () => screen.getByRole<HTMLInputElement>("switch", { name: "Clean up speech" });
  await user.click(screen.getByText("Leaves out repeated words."));
  expect([onChange.mock.calls, it().checked, describes(it())]).toEqual([[[true]], false, "Leaves out repeated words."]);
  rerender(draw({ on: true, busy: true }));
  await user.click(it());
  rerender(draw({ on: true, not: "Stop recording first" }));
  await user.click(it());
  expect([onChange.mock.calls.length, it().checked, it().disabled, describes(it())]).toEqual([1, true, true, "Stop recording first"]);
});

test("what cannot be chosen in a menu does nothing, leaves it open, and says why", async () => {
  const user = userEvent.setup();
  const [onMove, onDelete, onRename] = [mock(), mock(), mock()];
  const { container } = render(
    <Menu label="Session" note="Not while it is recorded">
      <MenuGroup title="This session">
        <MenuItem onClick={onRename}>Rename</MenuItem>
        <MenuItem onClick={onMove} not="There is no other project" sub="It keeps its text">
          Move
        </MenuItem>
      </MenuGroup>
      <MenuGroup title="The app">
        <MenuItem onClick={onDelete} to="#/gone" not>
          Delete
        </MenuItem>
        <MenuItem not={false}>Settings</MenuItem>
      </MenuGroup>
    </Menu>,
  );
  const { menu, hide } = open(container);
  const inside = within(menu);
  const item = (name: RegExp) => inside.getByRole("button", { name, hidden: true });
  expect([text(item(/^Move/)), describes(item(/^Delete/)), item(/^Settings/).hasAttribute("aria-disabled")]).toEqual(["MoveThere is no other project", "Not while it is recorded", false]);
  await user.click(item(/^Move/));
  await user.click(item(/^Delete/));
  expect([onMove.mock.calls.length, onDelete.mock.calls.length, hide.mock.calls.length]).toEqual([0, 0, 0]);
  // They can be reached by keyboard, to learn why. Left and right go to the group beside.
  item(/^Rename/).focus();
  await user.keyboard("{ArrowDown}{ArrowRight}");
  expect(focused()).toBe("Settings");
  await user.keyboard("{ArrowUp}{ArrowLeft}{ArrowLeft}");
  expect(focused()).toBe("Rename");
  await user.keyboard("{Enter}");
  expect([onRename.mock.calls.length, hide.mock.calls.length]).toEqual([1, 1]);
});

test("a select has its options in groups, and takes none that cannot be chosen", async () => {
  const user = userEvent.setup();
  const onChange = mock();
  const here = ["Pathumma", "Nemotron", "Poopey", "OpenThai"].map((name) => ({ value: name, name }));
  const engines: OptionGroup[] = [
    { name: "On this computer", note: "Sound stays here", options: here },
    { name: "In the cloud", options: [{ value: "Gemini", name: "Gemini", sub: "Many languages", not: "It needs a key" }, { value: "Google", name: "Google" }, { value: "Chinda", name: "Chinda" }, { value: "Whisper", name: "Whisper" }] },
  ];
  const { container } = render(<Select label="Engine" value="Poopey" onChange={onChange} options={engines} />);
  expect(text(screen.getByRole("combobox"))).toBe("Poopey");
  const { hide } = open(container);
  const groups = () => screen.getAllByRole("group", { hidden: true }).map((group) => [group.getAttribute("aria-labelledby") && text(document.getElementById(group.getAttribute("aria-labelledby")!)!), within(group).getAllByRole("option", { hidden: true }).length]);
  expect(groups()).toEqual([["On this computer", 4], ["In the cloud", 4]]);
  await user.click(screen.getByRole("option", { name: /^Gemini/, hidden: true }));
  expect([onChange.mock.calls.length, hide.mock.calls.length, text(screen.getByRole("option", { name: /^Gemini/, hidden: true }))]).toEqual([0, 0, "GeminiIt needs a key"]);
  // The name of a group finds all in it, and Enter takes the first that can be chosen.
  await user.type(screen.getByRole("searchbox", { hidden: true }), "cloud");
  expect(groups()).toEqual([["In the cloud", 4]]);
  await user.keyboard("{Enter}");
  expect([onChange.mock.calls, hide.mock.calls.length]).toEqual([[["Google"]], 1]);
});

test("the menu of a row keeps its keys, and neither opens the row", async () => {
  const user = userEvent.setup();
  const onOpen = mock();
  const { container } = render(
    <List label="Sessions">
      {["Monday", "Tuesday"].map((name) => (
        <Row
          key={name}
          name={name}
          onClick={() => onOpen(name)}
          tools={
            <Menu label={`More for ${name}`}>
              <MenuItem>Rename {name}</MenuItem>
              <MenuItem>Delete {name}</MenuItem>
            </Menu>
          }
        />
      ))}
    </List>,
  );
  await user.click(screen.getByRole("button", { name: "More for Monday" }));
  open(container);
  await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
  expect([focused(), onOpen.mock.calls]).toEqual(["Delete Monday", []]);
  screen.getByRole("button", { name: "Monday" }).focus();
  await user.keyboard("{ArrowDown}{Enter}");
  expect(onOpen.mock.calls).toEqual([["Tuesday"]]);
});

test("with boxes, pressing a row chooses it instead of opening it", async () => {
  const user = userEvent.setup();
  const onOpen = mock();
  function Example() {
    const [chosen, setChosen] = useState<string[]>([]);
    return (
      <List label="Sessions">
        {["Monday", "Tuesday", "Friday"].map((name) => (
          <Row key={name} name={name} onClick={onOpen} tools={<button type="button">More</button>} chosen={chosen.includes(name)} onChoose={(on) => setChosen(on ? [...chosen, name] : chosen.filter((it) => it !== name))} />
        ))}
      </List>
    );
  }
  render(<Example />);
  const chosen = () => screen.getAllByRole<HTMLInputElement>("checkbox").map((box) => box.checked);
  await user.click(screen.getByText("Monday"));
  await user.keyboard("{ArrowDown}{ArrowDown} ");
  expect([chosen(), onOpen.mock.calls.length, screen.queryByText("More")]).toEqual([[true, false, true], 0, null]);
  await user.click(screen.getByText("Monday"));
  expect(chosen()).toEqual([false, false, true]);
});

test("a menu stays open for an item that shows something else in it", async () => {
  function Inside() {
    const [moving, setMoving] = useState(false);
    return moving ? <MenuItem>Shop</MenuItem> : <MenuItem stays onClick={() => setMoving(true)}>Move to…</MenuItem>;
  }
  const { container } = render(<Menu label="More"><Inside /></Menu>);
  const { hide } = open(container);
  await userEvent.click(screen.getByText("Move to…"));
  expect(hide.mock.calls.length).toBe(0);
  await userEvent.click(screen.getByText("Shop"));
  expect(hide.mock.calls.length).toBe(1);
});

test("a row that cannot be used now says why and does nothing", async () => {
  const [onOpen, onChoose] = [mock(), mock()];
  const draw = (more: object) => <List label="Sessions"><Row name="Monday" to="#/monday" onClick={onOpen} not="It is being recorded" {...more} /></List>;
  const { rerender } = render(draw({}));
  const row = screen.getByRole("button", { name: /Monday/ });
  await userEvent.click(row);
  expect([row.title, row.getAttribute("aria-disabled")]).toEqual(["It is being recorded", "true"]);
  rerender(draw({ onChoose }));
  await userEvent.click(screen.getByText("Monday"));
  expect([onOpen.mock.calls.length, onChoose.mock.calls.length, screen.getByRole<HTMLInputElement>("checkbox").disabled]).toEqual([0, 0, true]);
});

test("a row leaves no room for what is not there", () => {
  const isLive = false;
  const { container } = render(<List label="Sessions"><Row name="Monday" sub={isLive && "now"} side={isLive && "Recording"} preview={isLive && "So"} /></List>);
  expect(container.querySelectorAll(".he-row > *").length).toBe(1);
  expect(container.querySelector(".he-row")!.hasAttribute("data-short")).toBe(true);
});

test("a view that cannot be opened leads nowhere", () => {
  render(<View to="#/listen" not="Stop the recording to listen">Listen</View>);
  const view = screen.getByRole("link", { name: "Listen" });
  expect([view.hasAttribute("href"), view.getAttribute("aria-disabled"), view.title]).toEqual([false, "true", "Stop the recording to listen"]);
});

test("a box for several shows that only some of them are chosen", async () => {
  function Example() {
    const [chosen, setChosen] = useState(1);
    return (
      <>
        <Checkbox checked={chosen === 3} some={chosen === 1} onChange={() => setChosen(3)}>Choose all</Checkbox>
        <button type="button" onClick={() => setChosen(1)}>Only one</button>
      </>
    );
  }
  render(<Example />);
  const shows = () => [screen.getByRole<HTMLInputElement>("checkbox").checked, screen.getByRole<HTMLInputElement>("checkbox").indeterminate];
  const before = shows();
  await userEvent.click(screen.getByText("Choose all"));
  const all = shows();
  await userEvent.click(screen.getByText("Only one"));
  expect([before, all, shows()]).toEqual([[false, true], [true, false], [false, true]]);
});

test("a search that can be closed has the focus, and Escape closes only it", async () => {
  const user = userEvent.setup();
  const [onClose, onKey] = [mock(), mock((event: React.KeyboardEvent) => event.defaultPrevented)];
  render(<div onKeyDown={onKey}><SearchField label="Find" value="sprint" onChange={() => {}} onClose={onClose} /></div>);
  expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  await user.keyboard("{Escape}");
  expect([onClose.mock.calls.length, onKey.mock.results.at(-1)!.value]).toEqual([1, true]);
  await user.click(screen.getByRole("button", { name: "Stop searching" }));
  expect(onClose.mock.calls.length).toBe(2);
});

test("people over each other are all named, also those there is no room for", () => {
  render(<Avatars of={["Ada", "Bob", "Cy"].map((name) => ({ name }))} most={2} />);
  expect(text(screen.getByRole("img", { name: "Ada, Bob, Cy" }))).toBe("AB+1");
});
