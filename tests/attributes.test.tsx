import { expect, test } from "bun:test";
import { cloneElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as helium from "../src/index.ts";

const h = helium;
const nothing = () => {};

/** Each component that draws an element, as small as it can be. */
const components: Record<string, ReactElement> = {
  Switch: <h.Switch label="x" on={false} onChange={nothing} />,
  About: <h.About facts={[]} />,
  Actions: <h.Actions>x</h.Actions>,
  ArrowLink: <h.ArrowLink to="#">x</h.ArrowLink>,
  Attachments: <h.Attachments of={[{ key: 1, name: "a.txt" }]} />,
  Avatar: <h.Avatar name="Ada" />,
  AvatarChoices: <h.AvatarChoices label="x" name="Ada" value="" onChange={nothing} choices={[]} />,
  Avatars: <h.Avatars of={[]} />,
  Block: <h.Block>x</h.Block>,
  Brand: <h.Brand to="#" name="x" />,
  Button: <h.Button>x</h.Button>,
  ButtonLink: <h.ButtonLink to="#">x</h.ButtonLink>,
  Caption: <h.Caption title="x" />,
  Card: <h.Card>x</h.Card>,
  Cards: <h.Cards>{null}</h.Cards>,
  Change: <h.Change after={{ tone: "pass", label: "x" }} />,
  Checkbox: <h.Checkbox>x</h.Checkbox>,
  Checks: <h.Checks checks={[]} />,
  Clock: <h.Clock label="x" rows={[]} now={0} />,
  Coil: <h.Coil of={3} />,
  ColumnChart: <h.ColumnChart label="x" columns={[]} />,
  Code: <h.Code>x</h.Code>,
  Command: <h.Command>x</h.Command>,
  CopyButton: <h.CopyButton text="x" />,
  Crumbs: <h.Crumbs of={[]} />,
  DatePicker: <h.DatePicker label="x" value="" onChange={nothing} />,
  Dialog: (
    <h.Dialog open={false} onClose={nothing} title="x">
      x
    </h.Dialog>
  ),
  Diff: <h.Diff lines={[]} />,
  DropZone: <h.DropZone label="x" onFiles={nothing} />,
  EditInPlace: <h.EditInPlace label="x" value="x" onSave={nothing} />,
  Face: <h.Face name="x" />,
  Faces: <h.Faces of={[]} />,
  Facts: <h.Facts>x</h.Facts>,
  Field: <h.Field label="x">x</h.Field>,
  Fields: <h.Fields>x</h.Fields>,
  FileButton: <h.FileButton onFiles={nothing}>x</h.FileButton>,
  FileView: <h.FileView name="x" kind="other" />,
  Fold: <h.Fold name="x">x</h.Fold>,
  Folds: <h.Folds label="x">{null}</h.Folds>,
  Foot: <h.Foot>x</h.Foot>,
  HandOver: <h.HandOver text="x" />,
  History: <h.History label="x" of={[]} />,
  Hit: <h.Hit to="#" name="x" />,
  Icon: <h.Icon name="pass" />,
  IconButton: <h.IconButton icon="pass" label="x" />,
  Input: <h.Input />,
  Lead: <h.Lead title="x" />,
  LineChart: <h.LineChart label="x" points={[]} />,
  Link: <h.Link to="#">x</h.Link>,
  List: <h.List label="x">{null}</h.List>,
  ListAndPage: (
    <h.ListAndPage label="x" list={null}>
      x
    </h.ListAndPage>
  ),
  LiveStatus: <h.LiveStatus state="live">x</h.LiveStatus>,
  Loading: <h.Loading />,
  Log: <h.Log lines={[]} />,
  LookChoices: <h.LookChoices />,
  LookMenu: <h.LookMenu />,
  Menu: <h.Menu label="x">x</h.Menu>,
  MenuGroup: <h.MenuGroup title="x">x</h.MenuGroup>,
  MenuItem: <h.MenuItem>x</h.MenuItem>,
  Meter: <h.Meter label="x" of={1} />,
  More: <h.More>x</h.More>,
  NothingToHandOver: <h.NothingToHandOver />,
  Notice: <h.Notice title="x" />,
  Outcome: <h.Outcome />,
  PageHead: <h.PageHead title="x" />,
  Pager: <h.Pager label="x">x</h.Pager>,
  Pair: <h.Pair>x</h.Pair>,
  Panel: (
    <h.Panel open onClose={nothing} title="x">
      x
    </h.Panel>
  ),
  Part: <h.Part title="x">x</h.Part>,
  Picker: <h.Picker label="x" onChange={nothing} options={[]} />,
  Pill: <h.Pill tone="pass">x</h.Pill>,
  Press: <h.Press icon="copy" label="x" />,
  PressMark: <h.PressMark />,
  Printed: <h.Printed>x</h.Printed>,
  Problem: <h.Problem>x</h.Problem>,
  Prose: <h.Prose>x</h.Prose>,
  ResultGroup: (
    <h.ResultGroup title="x" count={0}>
      x
    </h.ResultGroup>
  ),
  Row: <h.Row name="x" />,
  RowGroup: <h.RowGroup title="x">{null}</h.RowGroup>,
  Said: <h.Said tone="pass">x</h.Said>,
  SearchBox: <h.SearchBox value="" onChange={nothing} />,
  SearchField: <h.SearchField label="x" value="" onChange={nothing} />,
  Segments: <h.Segments label="x" value="" onChange={nothing} choices={[]} />,
  Select: <h.Select label="x" onChange={nothing} options={[]} />,
  Shell: <h.Shell brand="x">x</h.Shell>,
  Sidebar: <h.Sidebar label="x">{null}</h.Sidebar>,
  Slider: <h.Slider label="x" value={1} onChange={nothing} max={5} />,
  Sparkline: <h.Sparkline values={[1, 2]} />,
  Stat: <h.Stat value="1" label="x" />,
  Stats: <h.Stats>{null}</h.Stats>,
  Step: <h.Step tone="pass" title="x" />,
  Steps: <h.Steps>{null}</h.Steps>,
  SummaryCard: <h.SummaryCard to="#" name="x" />,
  Swatch: <h.Swatch hue={1} />,
  SystemMap: <h.SystemMap label="x" nodes={[]} edges={[]} />,
  Tab: <h.Tab to="#" name="x" />,
  Table: <h.Table label="x" columns={[]} rows={[]} keyOf={String} />,
  Tabs: <h.Tabs label="x" of={[]} />,
  Tag: <h.Tag>x</h.Tag>,
  TextArea: <h.TextArea />,
  Thread: <h.Thread d="M0 0h1" halo />,
  Threads: <h.Threads>{null}</h.Threads>,
  Toast: <h.Toast onClose={nothing} />,
  Track: <h.Track since={0} limit={1} />,
  TrendBars: <h.TrendBars of={["pass"]} />,
  View: <h.View to="#">x</h.View>,
  Views: <h.Views label="x">{null}</h.Views>,
  Well: <h.Well>x</h.Well>,
};
/** They draw nothing of their own, or several things. */
const without = ["Beads", "Cast", "Helium", "Highlight"];

test("no component is missing here", () => {
  const all = Object.entries(helium).flatMap(([name, it]) => (/^[A-Z]/.test(name) && typeof it === "function" ? [name] : []));
  expect([...Object.keys(components), ...without].sort()).toEqual(all.sort());
});

// JSX takes any data-* without a word, so one that is dropped is only noticed when a test of an app does not find it.
test.each(Object.entries(components))("%s gives its id and data-* to one element", (_, component) => {
  const box = document.createElement("div");
  box.innerHTML = renderToStaticMarkup(cloneElement(component, { id: "mine", "data-testid": "it" } as object));
  expect([...box.querySelectorAll('[data-testid="it"]')].map((element) => element.id)).toEqual(["mine"]);
});
