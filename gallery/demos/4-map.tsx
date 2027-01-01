import { Facts, type MapEdge, type MapNode, SystemMap } from "@wk-j/helium";

export const about = { group: "lines", title: "SystemMap", note: "A system with what came of it. The places are found by themselves: one only says what there is, and what leads where. Where there is no room it goes downwards.", wide: true };

const nodes: MapNode[] = [
  { key: "test", name: "Test", sub: "checkout", kind: "actor" },
  { key: "token", name: "POST /token", kind: "gate", group: "shop-api", tone: "pass" },
  {
    key: "orders",
    name: "POST /orders",
    group: "shop-api",
    tone: "fail",
    checks: [
      { key: "total", tone: "fail", name: "total", note: "1 failed", to: "#/evidence" },
      { key: "currency", tone: "pass", name: "currency", to: "#/evidence" },
    ],
  },
  { key: "payments", name: "POST /payments", group: "shop-api", tone: "running", checks: [{ key: "charge", tone: "running", name: "charge", note: "4 s" }] },
  { key: "stock", name: "Stock service", sub: "reserves items" },
  { key: "db", name: "Orders", sub: "PostgreSQL", kind: "store", tone: "pass" },
  { key: "gateway", name: "Payment gateway", sub: "sandbox" },
  { key: "mail", name: "Mail worker", group: "notifications", idle: true },
  { key: "mailbox", name: "Mailbox", group: "notifications", kind: "store", idle: true },
];
const edges: MapEdge[] = [
  { from: "test", to: "token", name: "password" },
  { from: "test", to: "orders", name: "token" },
  { from: "test", to: "payments", name: "token" },
  { from: "orders", to: "stock", name: "reserve", kind: "refused" },
  { from: "orders", to: "db", name: "insert" },
  { from: "payments", to: "gateway", name: "charge" },
  { from: "gateway", to: "payments", name: "webhook", kind: "reply" },
  { from: "db", to: "mail", name: "paid" },
  { from: "mail", to: "mailbox" },
];

export default function Demo() {
  return (
    <>
      <SystemMap label="The way of an order" nodes={nodes} edges={edges} />
      <Facts>
        <span>Dotted: nothing reached it</span>
        <span>Dashed: it comes back</span>
        <span>A cross: it was refused</span>
      </Facts>
    </>
  );
}
