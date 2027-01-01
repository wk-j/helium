import { expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type SyntheticEvent, useState } from "react";
import { Field, type Option, Select } from "../src/index.ts";

const text = (element: Element) => element.textContent!.replace(/\s+/g, " ").trim();
/** The browser opens it, which there is none of here. */
function open(container: Element) {
  const menu = container.querySelector<HTMLElement>("[popover]")!;
  menu.hidePopover = () => {
    for (const type of ["beforetoggle", "toggle"]) fireEvent(menu, Object.assign(new Event(type), { newState: "closed" }));
  };
  for (const type of ["beforetoggle", "toggle"]) fireEvent(menu, Object.assign(new Event(type), { newState: "open" }));
  return menu;
}
const named = (...names: string[]) => names.map((name): Option => ({ value: name, name }));
const options = () => screen.getAllByRole("option", { hidden: true });
/** There is no layout here either, so each choice is told in which line it is. */
const stand = (across: number) => options().forEach((option, i) => Object.defineProperty(option, "offsetTop", { value: Math.floor(i / across) * 36 }));
const focused = () => text(document.activeElement!);

test("a select is named by its field, says what is chosen, and sends it with the form", async () => {
  const user = userEvent.setup();
  const sent = mock();
  function Example() {
    const [who, setWho] = useState("");
    return (
      <form
        onSubmit={(event: SyntheticEvent<HTMLFormElement>) => {
          event.preventDefault();
          sent(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <Field label="Person" error="Somebody has to">
          <Select label="Person" name="person" value={who} onChange={setWho} placeholder="No one" options={[{ value: "ada", name: "Ada", side: "32 h free" }, { value: "bob", name: "Bob", side: "2 h free" }]} />
        </Field>
        <button type="submit">Add</button>
      </form>
    );
  }
  const { container } = render(<Example />);
  const field = screen.getByRole("combobox", { name: "Person" });
  expect([text(field), field.getAttribute("aria-invalid"), field.getAttribute("aria-expanded")]).toEqual(["No one", "true", "false"]);
  await user.click(screen.getByText("Add"));
  open(container);
  expect([field.getAttribute("aria-expanded"), options().map((o) => o.getAttribute("aria-selected"))]).toEqual(["true", ["false", "false"]]);
  await user.click(options()[1]!);
  expect([text(field), field.getAttribute("aria-expanded"), screen.queryByRole("option", { hidden: true })]).toEqual(["Bob2 h free", "false", null]);
  await user.click(screen.getByText("Add"));
  expect(sent.mock.calls).toEqual([[{ person: "" }], [{ person: "bob" }]]);
});

test("without a field to type in, letters go to the next name that begins with them", async () => {
  const user = userEvent.setup();
  const onChange = mock();
  const { container } = render(<Select label="City" value="Chiang Mai" onChange={onChange} options={named("Bangkok", "Chiang Mai", "Chiang Rai", "Khon Kaen", "Chonburi")} />);
  open(container);
  stand(1);
  expect([focused(), screen.queryByRole("searchbox", { hidden: true })]).toEqual(["Chiang Mai", null]);
  await user.keyboard("c");
  expect(focused()).toBe("Chiang Rai");
  await user.keyboard("ho"); // goes on with the c
  expect(focused()).toBe("Chonburi");
  await user.keyboard("{Home}");
  expect(focused()).toBe("Bangkok");
  await user.keyboard("{End}{ArrowUp}");
  expect(focused()).toBe("Khon Kaen");
  await user.keyboard("{Enter}");
  expect(onChange.mock.calls).toEqual([["Khon Kaen"]]);
});

test("with many, what is typed on a choice goes into the field", async () => {
  const user = userEvent.setup();
  const { container } = render(<Select label="Project" value="Mail" onChange={() => {}} options={named("Shop", "Mail", "Billing", "Search", "Docs", "Mobile", "Reports", "Stock")} />);
  open(container);
  const field = screen.getByRole("searchbox", { hidden: true });
  expect(document.activeElement).toBe(field);
  await user.keyboard("{ArrowDown}");
  expect(focused()).toBe("Shop");
  await user.keyboard("mo");
  expect([document.activeElement === field, options().map(text)]).toEqual([true, ["Mobile"]]);
});

test("beside each other, the arrow keys go through the choices as they stand", async () => {
  const user = userEvent.setup();
  const { container } = render(<Select label="Project" onChange={() => {}} options={named("a1", "b1", "c1", "a2", "b2", "c2", "a3", "b3")} />);
  open(container);
  stand(3);
  const keys = async (typed: string) => {
    await user.keyboard(typed);
    return focused();
  };
  options()[0]!.focus();
  expect([await keys("{ArrowRight}{ArrowRight}"), await keys("{ArrowDown}"), await keys("{ArrowDown}"), await keys("{ArrowDown}"), await keys("{ArrowUp}"), await keys("{ArrowLeft}")]).toEqual(["c1", "c2", "b3", "b3", "b2", "a2"]);
  await user.keyboard("{ArrowUp}{ArrowUp}");
  expect(document.activeElement).toBe(screen.getByRole("searchbox", { hidden: true }));
});
