import { IconButton, Tabs, type TabProps, hueOf } from "@wk-j/helium";

export const about = { group: "actions", title: "Tabs", note: "The projects of an app, as the tabs of Shell. The open one runs into its sheet, and those there is no room for are in a menu. The example app has them at work, with the views of each project on the sheet.", wide: true };

const names = ["Shop", "Mail", "Billing", "Search", "Docs", "Mobile", "Reports", "Stock", "Coupons", "Warehouse", "Customers", "Analytics"];

export default function Demo() {
  const open = location.hash.split("?")[1] ?? "Billing";
  const projects = names.map((name, i): TabProps => ({ to: `#/actions?${name}`, name, hue: hueOf(i + 1), current: name === open }));
  return (
    <div className="demo-desk">
      <Tabs label="Projects" of={[{ to: "#/actions?all", name: "All projects", current: open === "all" }, ...projects]}>
        <IconButton icon="plus" label="New project" size={16} />
      </Tabs>
      <div />
    </div>
  );
}
