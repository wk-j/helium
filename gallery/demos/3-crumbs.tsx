import { Crumbs } from "@wk-j/helium";

export const about = { group: "actions", title: "Crumbs", note: "What a page lies in, for an app that has no list at its side. They stand beside the brand, as the status of Shell, or above the page." };

export default function Demo() {
  return <Crumbs of={[{ name: "Shop", to: "#/actions" }, { name: "checkout-totals", to: "#/actions" }, { name: "Run 77" }]} />;
}
