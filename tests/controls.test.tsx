import { afterEach, describe, expect, jest, mock, test } from "bun:test";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, useState } from "react";
import { Attachments, Avatar, AvatarChoices, Button, choicesOf, ColumnChart, DatePicker, Dialog, DropZone, EditInPlace, Fold, Folds, hueOf, Icon, List, Log, Menu, Meter, moved, Panel, patterns, Row, scenes, Slider, Toast } from "../src/index.ts";

const text = (element: Element) => element.textContent!.replace(/\s+/g, " ").trim();

/** Opens the only menu, which a browser does by itself. */
function openMenu(container: HTMLElement) {
  const menu = container.querySelector<HTMLElement>("[popover]")!;
  const hide = mock();
  menu.hidePopover = hide;
  for (const type of ["beforetoggle", "toggle"]) fireEvent(menu, Object.assign(new Event(type), { newState: "open" }));
  return { menu, hide };
}

test("what is in a menu can close it", async () => {
  const { container } = render(
    <Menu label="Days" button="Days">
      {(close) => <Button onClick={close}>Monday</Button>}
    </Menu>,
  );
  const { hide } = openMenu(container);
  await userEvent.click(screen.getByText("Monday"));
  expect(hide).toHaveBeenCalledTimes(1);
});

test("an icon can be a path of the app's own", () => {
  const { container } = render(<Icon name="M3 8h10" />);
  expect([container.querySelector("path")!.getAttribute("d"), container.querySelector("svg")!.hasAttribute("data-icon")]).toEqual(["M3 8h10", false]);
});

test("a line of a log can hold what one presses", async () => {
  const onUndo = mock();
  render(<Log prose lines={[{ key: 1, text: <Button onClick={onUndo}>Undo</Button> }]} />);
  await userEvent.click(screen.getByText("Undo"));
  expect(onUndo).toHaveBeenCalledTimes(1);
});

test("hues come again after six", () => {
  expect([1, 6, 7, 12, 13, 0].map(hueOf)).toEqual([1, 6, 1, 6, 1, 6]);
});

test("the letter of a name is one that it is spoken with first", () => {
  const letter = (name: string) => render(<Avatar name={name} />).container.textContent;
  expect(["ada", "เอก", "ใจดี", "(Bob)", "7up", "", "!"].map(letter)).toEqual(["A", "อ", "จ", "B", "7", "", "!"]);
});

test("a picture is chosen among all sets, and its name finds it again", async () => {
  const onChange = mock();
  const groups = [{ name: "Scenes", choices: choicesOf(scenes) }, { name: "Patterns", choices: choicesOf(patterns) }];
  render(<AvatarChoices label="Picture" name="Ada" value="moon" onChange={onChange} choices={groups} />);
  const radios = screen.getAllByRole<HTMLInputElement>("radio");
  expect([new Set(radios.map((radio) => radio.name)).size, radios.filter((radio) => radio.checked).map((radio) => radio.getAttribute("aria-label"))]).toEqual([1, ["moon"]]);
  await userEvent.click(within(screen.getByRole("group", { name: "Patterns" })).getByRole("radio", { name: "waves" }));
  expect(onChange.mock.calls).toEqual([["waves"]]);
  const pictures = { ...scenes, ...patterns };
  expect(Object.keys(pictures).length).toBe(radios.length);
  const shown = (chosen: string) => render(<Avatar name="Ada" src={pictures[chosen]} />).container;
  expect([shown("waves").querySelectorAll("svg").length, shown("gone").textContent]).toEqual([1, "A"]);
});

describe("Slider", () => {
  const range = () => screen.getByRole<HTMLInputElement>("slider");
  const slide = (to: number) => fireEvent.input(range(), { target: { value: String(to) } });
  const letGo = () => act(async () => void range().dispatchEvent(new Event("change", { bubbles: true })));
  const names = ["low", "middle", "high"];
  const slider = (props: Partial<Parameters<typeof Slider>[0]>) => <Slider label="Impact" value={1} min={1} max={3} says={(n) => names[n - 1]!} onChange={() => {}} {...props} />;

  test("tells each value it is moved over, and only the last as chosen", async () => {
    const [onTry, onChange] = [mock(), mock()];
    function Example() {
      const [value, setValue] = useState(1);
      return slider({ value, onTry, onChange: (next) => (onChange(next), setValue(next)) });
    }
    render(<Example />);
    slide(2);
    slide(3);
    expect([onTry.mock.calls.flat(), onChange.mock.calls.length, range().getAttribute("aria-valuetext")]).toEqual([[2, 3], 0, "high"]);
    await letGo();
    expect([onChange.mock.calls.flat(), onTry.mock.calls.at(-1), range().value]).toEqual([[3], [undefined], "3"]);
  });

  test("shows what was chosen while it is saved, and what holds when that is refused", async () => {
    const { promise, resolve } = Promise.withResolvers<void>();
    render(slider({ onChange: () => promise }));
    slide(3);
    await letGo();
    expect(range().value).toBe("3");
    await act(async () => resolve());
    expect(range().value).toBe("1");
  });

  test("let go where it began, nothing is chosen", () => {
    const [onTry, onChange] = [mock(), mock()];
    render(slider({ value: 2, onTry, onChange }));
    fireEvent.pointerDown(range());
    slide(3);
    slide(2);
    fireEvent.pointerUp(window);
    expect([onTry.mock.calls.at(-1), onChange.mock.calls.length]).toEqual([[undefined], 0]);
  });

  test("an answer to an older choice leaves alone what it is moved over now", async () => {
    const { promise, resolve } = Promise.withResolvers<void>();
    render(slider({ onChange: () => promise }));
    slide(2);
    await letGo();
    slide(3);
    await act(async () => resolve());
    expect(range().value).toBe("3");
  });
});

describe("EditInPlace", () => {
  function Example({ onSave = () => {}, first = "Totals", ...rest }: { onSave?: (value: string) => unknown; first?: string } & Partial<Parameters<typeof EditInPlace>[0]>) {
    const [value, setValue] = useState(first);
    return (
      <>
        <EditInPlace
          label="Title"
          empty="Add a title"
          {...rest}
          value={value}
          onSave={async (next) => {
            if ((await onSave(next)) === false) return false;
            setValue(next);
          }}
        />
        <button type="button">elsewhere</button>
      </>
    );
  }
  const field = () => screen.queryByRole<HTMLTextAreaElement>("textbox");
  const pen = () => screen.getByRole("button", { name: "Edit Title" });

  test("Enter saves once, and the focus goes back to the pen", async () => {
    const user = userEvent.setup();
    const onSave = mock();
    render(<Example onSave={onSave} />);
    await user.click(screen.getByText("Totals"));
    expect(document.activeElement).toBe(field());
    await user.keyboard("  Sums {Enter}");
    expect([onSave.mock.calls, field(), document.activeElement === pen()]).toEqual([[["Sums"]], null, true]);
    expect(screen.getByText("Sums")).toBeDefined();
  });

  test("leaving it saves, and the focus stays where one went", async () => {
    const user = userEvent.setup();
    const onSave = mock();
    render(<Example onSave={onSave} />);
    await user.click(pen());
    await user.keyboard("Sums");
    await user.click(screen.getByText("elsewhere"));
    expect([onSave.mock.calls, field(), document.activeElement === screen.getByText("elsewhere")]).toEqual([[["Sums"]], null, true]);
  });

  test("Escape saves nothing, and is not for the dialog it is in", async () => {
    const user = userEvent.setup();
    const onSave = mock();
    render(<Example onSave={onSave} />);
    await user.click(pen());
    await user.keyboard("Sums");
    expect(fireEvent.keyDown(field()!, { key: "Escape" })).toBe(false);
    expect([onSave.mock.calls.length, field(), document.activeElement === pen()]).toEqual([0, null, true]);
    expect(screen.getByText("Totals")).toBeDefined();
  });

  test("what is refused stays open with what was typed", async () => {
    const user = userEvent.setup();
    render(<Example onSave={async () => false} />);
    await user.click(pen());
    await user.keyboard("Sums{Enter}");
    expect([field()!.value, field()!.readOnly, document.activeElement === field()]).toEqual(["Sums", false, true]);
  });

  test("the same text is not saved, and an empty one not where there has to be one", async () => {
    const user = userEvent.setup();
    const onSave = mock();
    render(<Example onSave={onSave} field={{ required: true }} />);
    await user.click(pen());
    await user.keyboard("{Enter}");
    await user.click(pen());
    await user.keyboard("{Backspace}{Enter}");
    expect([onSave.mock.calls.length, field()]).toEqual([0, null]);
    expect(screen.getByText("Totals")).toBeDefined();
  });

  test("a word that is still being composed is not sent by its Enter", async () => {
    const onSave = mock();
    render(<Example onSave={onSave} />);
    await userEvent.click(pen());
    fireEvent.change(field()!, { target: { value: "合計" } });
    fireEvent.keyDown(field()!, { key: "Enter", keyCode: 229 });
    expect([onSave.mock.calls.length, field() !== null]).toEqual([0, true]);
  });

  test("in one of several lines Enter begins a line, and with Ctrl it saves", async () => {
    const user = userEvent.setup();
    const onSave = mock();
    render(<Example onSave={onSave} lines />);
    await user.click(pen());
    await user.keyboard("{Enter}more{Control>}{Enter}{/Control}");
    expect(onSave.mock.calls).toEqual([["Totals\nmore"]]);
  });

  test("a link in it stays a link, and nothing can be opened where it is only shown", async () => {
    const user = userEvent.setup();
    const shown = (readOnly: boolean, value = "#12") => (
      <EditInPlace label="Title" value={value} onSave={() => {}} readOnly={readOnly} empty="Add a title">
        <a href="#12">#12</a>
      </EditInPlace>
    );
    const { rerender } = render(shown(false));
    await user.click(screen.getByRole("link"));
    expect(field()).toBeNull();
    rerender(shown(true));
    expect([screen.getByRole("link") !== null, screen.queryByRole("button")]).toEqual([true, null]);
    rerender(shown(true, ""));
    expect([screen.queryByRole("link"), screen.queryByRole("button")]).toEqual([null, null]);
    rerender(shown(false, ""));
    await user.click(screen.getByText("Add a title"));
    expect(field()!.value).toBe("");
  });
});

describe("Toast", () => {
  afterEach(() => void jest.useRealTimers());
  const wait = (ms: number) => act(() => void jest.advanceTimersByTime(ms));

  test("goes when its time is over, which a new drawing does not prolong and another event does", () => {
    jest.useFakeTimers();
    const onClose = mock();
    // Each time with another function, as apps write it.
    const toast = (about: string) => (
      <Toast about={about} lasts={1000} onClose={() => onClose()}>
        Finished.
      </Toast>
    );
    const { rerender } = render(toast("a"));
    wait(600);
    rerender(toast("a"));
    wait(300);
    rerender(toast("b"));
    wait(600);
    expect(onClose).toHaveBeenCalledTimes(0);
    wait(400);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("stays while a pointer or the focus is on it, and the next one is not held by that", () => {
    jest.useFakeTimers();
    const onClose = mock();
    const toast = (says?: string) => (
      <Toast lasts={1000} onClose={onClose} action={<button type="button">Undo</button>}>
        {says}
      </Toast>
    );
    const { rerender } = render(toast("One"));
    const place = screen.getByRole("status");
    fireEvent.pointerEnter(screen.getByText("One").parentElement!);
    act(() => screen.getByText("Undo").focus());
    fireEvent.pointerLeave(screen.getByText("One").parentElement!);
    wait(5000);
    expect(onClose).toHaveBeenCalledTimes(0);
    rerender(toast());
    expect([screen.getByRole("status") === place, place.textContent]).toEqual([true, ""]); // the same element, or the next is not read out
    rerender(toast("Two"));
    wait(1000);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

test("the focus also goes back when a panel is taken off the page as it is", async () => {
  const user = userEvent.setup();
  function Example() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Edit</Button>
        {open && (
          <Panel open onClose={() => setOpen(false)} title="The task">
            <input aria-label="Name" autoFocus />
          </Panel>
        )}
      </>
    );
  }
  render(<Example />);
  await user.click(screen.getByText("Edit"));
  expect(document.activeElement).toBe(screen.getByLabelText("Name"));
  await user.keyboard("{Escape}");
  expect([screen.queryByRole("region"), document.activeElement === screen.getByText("Edit")]).toEqual([null, true]);
});

test("Escape closes a panel unless something in it took the key, and the focus goes back to where it came from", async () => {
  const user = userEvent.setup();
  function Example() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(!open)}>Agent</Button>
        <Panel open={open} onClose={() => setOpen(false)} title="The agent">
          <EditInPlace label="Note" value="text" onSave={() => {}} />
          <input aria-label="Message" autoFocus />
        </Panel>
      </>
    );
  }
  render(<Example />);
  const agent = screen.getByText("Agent");
  await user.click(agent);
  expect(document.activeElement).toBe(screen.getByLabelText("Message"));
  await user.click(screen.getByText("text"));
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("region", { name: "The agent" })).not.toBeNull();
  await user.keyboard("{Escape}");
  expect([screen.queryByRole("region"), document.activeElement === agent]).toEqual([null, true]);
});

describe("DatePicker", () => {
  const day = (container: HTMLElement, at: string) => container.querySelector<HTMLButtonElement>(`[data-day="${at}"]`)!;
  function show(props: Partial<Parameters<typeof DatePicker>[0]> = {}) {
    const onChange = mock();
    const { container } = render(<DatePicker label="Due" value="" today="2026-12-28" onChange={onChange} {...props} />);
    return { container, onChange, ...openMenu(container) };
  }

  test("offers the next days over the end of the year, and says what else is on them", () => {
    const { container } = show({ marks: (at) => (at === "2027-01-01" ? [{ key: 1, title: "Refunds", hue: 2 }] : []) });
    const all = [...container.querySelectorAll<HTMLElement>(".he-day")];
    expect([all.length, all[0]!.dataset.day, all[13]!.dataset.day]).toEqual([14, "2026-12-28", "2027-01-10"]);
    expect([0, 1, 4, 5].map((i) => text(all[i]!))).toEqual(["today28", "Tue29", "Fri1 Jan", "Sat2"]);
    expect(all[4]!.getAttribute("aria-label")).toBe("Friday 1 January, Refunds");
    expect(all.filter((it) => it.dataset.weekend).map((it) => it.dataset.day)).toEqual(["2027-01-02", "2027-01-03", "2027-01-09", "2027-01-10"]);
  });

  test("each day is there once where the clocks change", () => {
    const { container } = show({ today: "2026-03-27", days: 7 });
    expect([...container.querySelectorAll<HTMLElement>(".he-day")].map((it) => it.dataset.day!.slice(8))).toEqual(["27", "28", "29", "30", "31", "01", "02"]);
  });

  test("begins at the chosen day, the arrow keys go by days and weeks, and a press chooses and closes", async () => {
    const user = userEvent.setup();
    const { container, onChange, hide } = show({ value: "2026-12-30" });
    expect(document.activeElement).toBe(day(container, "2026-12-30"));
    await user.keyboard("{ArrowDown}{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(document.activeElement).toBe(day(container, "2027-01-03"));
    await user.keyboard("{Enter}");
    expect([onChange.mock.calls, hide.mock.calls.length]).toEqual([[["2027-01-03"]], 1]);
  });

  test("the day that is chosen already only closes it, and none is a choice unless there has to be one", async () => {
    const user = userEvent.setup();
    const { container, onChange } = show({ value: "2026-12-30", none: "No due date" });
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByText("No due date"));
    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(day(container, "2027-01-04"));
    await user.click(day(container, "2026-12-30"));
    expect(onChange).toHaveBeenCalledTimes(0);
    await user.click(screen.getByText("No due date"));
    expect(onChange.mock.calls).toEqual([[""]]);
  });

  test("a date that is typed counts once it is done, one from the calendar at once, and one out of bounds not", () => {
    const { onChange, menu } = show({ min: "2026-12-01", max: "2027-12-31" });
    const input = menu.querySelector<HTMLInputElement>('input[type="date"]')!;
    fireEvent.keyDown(input, { key: "2" });
    fireEvent.change(input, { target: { value: "2027-02-03" } });
    expect(onChange).toHaveBeenCalledTimes(0);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange.mock.calls).toEqual([["2027-02-03"]]);

    fireEvent.pointerDown(input);
    fireEvent.change(input, { target: { value: "2027-03-04" } });
    expect(onChange.mock.calls.at(-1)).toEqual(["2027-03-04"]);

    fireEvent.change(input, { target: { value: "0027-03-04" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  test("the year is only said when it is another", () => {
    const says = (value: string) => text(render(<DatePicker label="Due" value={value} today="2026-12-28" onChange={() => {}} />).container.querySelector("button")!);
    expect([says("2026-12-30"), says("2027-01-02"), says("")]).toEqual([expect.stringMatching(/^Due Wed,? 30 Dec$/), expect.stringMatching(/^Due Sat,? 2 Jan 2027$/), "Due No date"]);
  });
});

describe("rows that can be moved", () => {
  const real = Element.prototype.getBoundingClientRect;
  afterEach(() => {
    Element.prototype.getBoundingClientRect = real;
  });
  /** Each row is 40 high, one below the other. */
  const layOut = () => {
    Element.prototype.getBoundingClientRect = function (this: Element) {
      const at = this.hasAttribute("data-movable") ? [...document.querySelectorAll("[data-movable]")].indexOf(this) : 0;
      return new DOMRect(0, at * 40, 300, 40);
    };
  };
  const grips = () => screen.getAllByRole("button", { name: /^Move / });
  const drag = (type: string, target: Element, clientY = 0) => {
    const dataTransfer = { setData() {}, setDragImage() {}, types: ["text/plain"] };
    return fireEvent(target, Object.assign(new Event(type, { bubbles: true, cancelable: true }), { clientY, dataTransfer }));
  };
  const list = (onMove: (from: number, to: number) => void, children?: ReactNode) => (
    <Folds label="Tasks" onMove={onMove}>
      {["a", "b", "c", "d"].map((name) => (
        <Fold key={name} name={name} open={name === "b"}>
          {children}
        </Fold>
      ))}
    </Folds>
  );

  test("moved puts one in its place in the new order", () => {
    expect([moved(["a", "b", "c"], 0, 2), moved(["a", "b", "c"], 2, 0), moved(["a", "b", "c"], 1, 1)]).toEqual([["b", "c", "a"], ["c", "a", "b"], ["a", "b", "c"]]);
  });

  test("a row goes to where it is let go, above or below the middle of another", () => {
    const onMove = mock();
    const { container } = render(list(onMove));
    layOut();
    const take = (from: number, y: number) => {
      const grip = grips()[from]!;
      drag("dragstart", grip);
      drag("dragover", container.querySelectorAll(".he-fold")[2]!, y);
      const line = container.querySelector<HTMLElement>(".he-move-line")?.style.top;
      drag("drop", container.querySelectorAll(".he-fold")[2]!, y);
      drag("dragend", grip);
      return line;
    };
    expect([take(0, 95), take(0, 110), take(3, 5), take(3, 999)]).toEqual(["80px", "120px", "0px", "160px"]);
    expect(onMove.mock.calls).toEqual([[0, 1], [0, 2], [3, 0]]); // the last was let go where it was
    expect([container.querySelector(".he-move-line"), container.querySelector("[data-moving]")]).toEqual([null, null]);
  });

  test("only a grip takes a row, and nothing from elsewhere is taken", () => {
    const onMove = mock();
    const { container } = render(list(onMove));
    layOut();
    drag("dragstart", screen.getByRole("button", { name: "a" }));
    expect(drag("dragover", container.querySelectorAll(".he-fold")[2]!, 110)).toBe(true); // not prevented, so it cannot be let go here
    drag("drop", container.querySelectorAll(".he-fold")[2]!, 110);
    expect(onMove).toHaveBeenCalledTimes(0);
  });

  test("the arrow keys move a row, which keeps the focus, and say where it is", async () => {
    const user = userEvent.setup();
    Element.prototype.scrollIntoView ??= () => {};
    function Example() {
      const [names, setNames] = useState(["a", "b", "c"]);
      return (
        <List label="Columns" onMove={(from, to) => setNames(moved(names, from, to))}>
          {names.map((name) => (
            <Row key={name} name={name} />
          ))}
        </List>
      );
    }
    const { container } = render(<Example />);
    const order = () => [...container.querySelectorAll(".he-row-name")].map((it) => it.textContent).join("");
    act(() => grips()[0]!.focus());
    await user.keyboard("{ArrowUp}{ArrowDown}");
    expect([order(), screen.getByRole("status").textContent, document.activeElement === screen.getByRole("button", { name: "Move a" })]).toEqual(["bac", "2 of 3", true]);
    await user.keyboard("{End}");
    expect(order()).toBe("bca");
    await user.keyboard("{Home}");
    expect(order()).toBe("abc");
  });

  test("rows in an open row have no grip, and are not counted", async () => {
    const onMove = mock();
    render(
      list(
        onMove,
        <List label="In it">
          <Row name="inner" />
        </List>,
      ),
    );
    expect(grips().length).toBe(4);
    act(() => grips()[2]!.focus());
    await userEvent.keyboard("{ArrowUp}");
    expect(onMove.mock.calls).toEqual([[2, 1]]);
  });
});

test("a meter that is past its end is full, and shows where the end was", () => {
  const meter = (of: number, max: number) => {
    const { container } = render(<Meter label="Hours" of={of} max={max} unit=" h" />);
    const it = container.querySelector("[role=meter]")!;
    return [it.getAttribute("aria-valuetext"), container.querySelector<HTMLElement>(".he-portion")!.style.width, container.querySelector<HTMLElement>(".he-meter-limit")?.style.left];
  };
  expect([meter(10, 40), meter(50, 40), meter(0, 0)]).toEqual([
    ["10 h of 40 h", "25%", undefined],
    ["50 h of 40 h", "100%", "80%"],
    ["0 h of 0 h", "0%", undefined],
  ]);
});

test("the highest column fills the chart, and one of nothing is still a number", () => {
  const columns = (of: number[]) => [...render(<ColumnChart label="Weeks" columns={of.map((n, i) => ({ key: String(i), label: `w${i}`, of: [{ value: n, label: "done" }, { value: n / 2, label: "late" }] }))} />).container.querySelectorAll(".he-column")];
  const [four, none] = columns([4, 0]);
  expect([...four!.querySelectorAll<HTMLElement>(".he-portion")].map((it) => Number(it.style.getPropertyValue("--he-share")).toFixed(2))).toEqual(["0.33", "0.67"]); // from the top down
  expect([four, none].map((it) => text(it!))).toEqual(["6w0done 4, late 2", "0w1"]);
  expect(columns([0, 0]).map((it) => it.querySelectorAll(".he-portion").length)).toEqual([0, 0]);
});

describe("DropZone", () => {
  const picture = new File(["x"], "a.png", { type: "image/png" });
  const carry = (type: string, target: EventTarget, { files = [] as File[], text = "" }) => {
    const data = { files, types: [...(files.length ? ["Files"] : []), ...(text ? ["text/plain"] : [])], getData: () => text, dropEffect: "" };
    return fireEvent(target as Element, Object.assign(new Event(type, { bubbles: true, cancelable: true }), { [type === "paste" ? "clipboardData" : "dataTransfer"]: data }));
  };
  function show(page = false) {
    const [onFiles, onText] = [mock(), mock()];
    render(
      <>
        <DropZone label="Drop here" page={page} onFiles={onFiles} onText={onText}>
          <textarea aria-label="Message" />
          <p>around</p>
        </DropZone>
        <input aria-label="Outside" />
      </>,
    );
    return { onFiles, onText, message: screen.getByLabelText("Message"), around: screen.getByText("around"), outside: screen.getByLabelText("Outside") };
  }

  test("takes files wherever they are let go in it, and text only beside its fields", () => {
    const { onFiles, onText, message, around, outside } = show();
    expect(carry("dragover", message, { files: [picture] })).toBe(false);
    expect(screen.getByText("Drop here")).toBeDefined();
    carry("drop", message, { files: [picture] });
    expect([onFiles.mock.calls, screen.queryByText("Drop here")]).toEqual([[[[picture]]], null]);
    expect(carry("drop", message, { text: "words" })).toBe(true); // the field takes it itself
    expect(carry("drop", around, { text: "words" })).toBe(false);
    expect(onText.mock.calls).toEqual([["words"]]);
    expect(carry("drop", outside, { files: [picture] })).toBe(true);
  });

  test("pasted text goes before the picture that Word adds of it, and a file before its name", () => {
    const { onFiles, onText, message, around } = show();
    carry("paste", around, { files: [picture], text: "A table" });
    expect([onText.mock.calls, onFiles.mock.calls.length]).toEqual([[["A table"]], 0]);
    expect(carry("paste", message, { files: [picture], text: "A table" })).toBe(true);
    expect(carry("paste", message, { files: [picture], text: "a.png" })).toBe(false);
    expect(onFiles.mock.calls).toEqual([[[picture]]]);
  });

  test("for the whole page it leaves alone other fields, what the page drags itself, and what an open dialog is over", () => {
    const { onFiles, outside } = show(true);
    expect(carry("paste", outside, { files: [picture] })).toBe(true);
    fireEvent(document.body, new Event("dragstart", { bubbles: true }));
    expect(carry("drop", document.body, { files: [picture] })).toBe(true);
    fireEvent(document.body, new Event("dragend", { bubbles: true }));
    const { unmount } = render(
      <Dialog open onClose={() => {}} title="Other">
        x
      </Dialog>,
    );
    // It is not taken, and the browser does not open it in place of the page either.
    expect(carry("drop", document.body, { files: [picture] })).toBe(false);
    unmount();
    expect(onFiles).toHaveBeenCalledTimes(0);
    expect(carry("drop", document.body, { files: [picture] })).toBe(false);
    expect(onFiles).toHaveBeenCalledTimes(1);
  });
});

test("what is given as data keeps its own data-*", () => {
  const { container } = render(
    <>
      <Attachments of={[{ key: 1, name: "a.png", "data-testid": "file" }]} />
      <AvatarChoices label="Picture" name="Ada" value="" onChange={() => {}} choices={[{ value: "", label: "Letter", "data-testid": "letter" }]} />
      <ColumnChart label="Weeks" columns={[{ key: "1", label: "1", of: 1, "data-testid": "week" }]} />
    </>,
  );
  expect([...container.querySelectorAll<HTMLElement>("[data-testid]")].map((it) => `${it.tagName} ${it.dataset.testid}`)).toEqual(["LI file", "LABEL letter", "LI week"]);
});

test("an attachment is taken away by its own button", async () => {
  const onRemove = mock();
  const { rerender, container } = render(<Attachments of={[{ key: 1, name: "a.png" }, { key: 2, name: "b.png" }]} onRemove={onRemove} />);
  await userEvent.click(screen.getByRole("button", { name: "Remove b.png" }));
  expect(onRemove.mock.calls).toEqual([[2]]);
  rerender(<Attachments of={[]} />);
  expect(container.innerHTML).toBe("");
});
