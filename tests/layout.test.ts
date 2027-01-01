import { expect, test } from "bun:test";
import { type MapEdge, type MapNode, placeMap } from "../src/layout.ts";

const nodes: MapNode[] = [
  { key: "test", name: "Test", kind: "actor" },
  { key: "token", name: "POST /token", group: "shop-api", kind: "gate" },
  { key: "orders", name: "POST /orders", sub: "create order", group: "shop-api", checks: [{ key: "1", tone: "fail", name: "total is right", note: "1 failed" }] },
  { key: "payments", name: "POST /payments", group: "shop-api" },
  { key: "stock", name: "Stock service" },
  { key: "db", name: "Orders database", kind: "store" },
  { key: "gateway", name: "Payment gateway" },
  { key: "mail", name: "Mail worker", group: "notifications" },
  { key: "mailbox", name: "Mailbox", group: "notifications", idle: true },
];
const edges: MapEdge[] = [
  { from: "test", to: "token", name: "user and password" },
  { from: "test", to: "orders", name: "with token" },
  { from: "test", to: "payments", name: "with token" },
  { from: "orders", to: "stock" },
  { from: "orders", to: "db", name: "insert" },
  { from: "payments", to: "gateway", name: "charge" },
  { from: "gateway", to: "payments", name: "webhook", kind: "reply" },
  { from: "db", to: "mail", name: "order paid" },
  { from: "mail", to: "mailbox" },
];

type Box = { x: number; y: number; width: number; height: number };
const meets = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const holds = (a: Box, b: Box) => a.x <= b.x && a.y <= b.y && a.x + a.width >= b.x + b.width && a.y + a.height >= b.y + b.height;

/** What has to hold for every map, whichever way it goes. */
function check(nodes: readonly MapNode[], edges: readonly MapEdge[], down: boolean) {
  const map = placeMap(nodes, edges, down);
  const whole = { x: 0, y: 0, width: map.width, height: map.height };
  map.nodes.forEach((box, i) => {
    expect(holds(whole, box)).toBe(true);
    for (const other of map.nodes.slice(i + 1)) expect(meets(box, other)).toBe(false);
    for (const group of map.groups) expect([holds(group, box), meets(group, box)]).toEqual(group.name === nodes[i]!.group ? [true, true] : [false, false]);
  });
  map.groups.forEach((group, i) => map.groups.slice(i + 1).forEach((other) => expect(meets(group, other)).toBe(false)));
  for (const { line, head } of map.edges) expect(`${line}${head}`).not.toMatch(/NaN|Infinity|undefined/);
  return map;
}

test("each node comes after those that lead to it, to the right or below", () => {
  for (const down of [false, true]) {
    const map = check(nodes, edges, down);
    const at = (key: string) => map.nodes[nodes.findIndex((n) => n.key === key)]![down ? "y" : "x"];
    for (const { from, to, kind } of edges) expect(at(to) > at(from)).toBe(kind !== "reply");
    // Three lines leave the test beside each other, and their names still stand apart.
    const names = map.edges.flatMap(({ edge, label }): Box[] => (label ? [{ x: label.x - edge.name!.length * 3.3, y: label.y - 8, width: edge.name!.length * 6.6, height: 16 }] : []));
    names.forEach((name, i) => expect([...names.slice(i + 1), ...map.nodes].filter((other) => meets(name, other))).toEqual([]));
    expect(map.edges.at(-1)!.idle).toBe(true);
    expect(map.edges[0]!.idle).toBe(false);
  }
});

test("circles, lines to itself, and lines to what is not there do not break it", () => {
  const few = nodes.slice(0, 3);
  const all: MapEdge[] = [
    { from: "test", to: "token" },
    { from: "token", to: "orders" },
    { from: "orders", to: "test" },
    { from: "orders", to: "orders", name: "again" },
    { from: "orders", to: "gone" },
  ];
  for (const down of [false, true]) expect(check(few, all, down).edges).toHaveLength(4);
  expect(placeMap([], [])).toMatchObject({ width: 0, height: 0 });
  check(few, [], false);
});

test("any map keeps its nodes apart and in their groups", () => {
  let seed = 7;
  const random = (below: number) => (seed = (seed * 48271) % 2147483647) % below;
  const kinds = [undefined, undefined, "actor", "gate", "store"] as const;
  for (let round = 0; round < 150; round++) {
    const some = Array.from({ length: 1 + random(14) }, (_, i): MapNode => {
      const group = random(5);
      return { key: String(i), name: "n".repeat(1 + random(40)), sub: random(2) ? "a\nb" : undefined, kind: kinds[random(5)], group: group < 3 ? `group ${"g".repeat(group * 20)}` : undefined };
    });
    const ties = Array.from({ length: random(24) }, (): MapEdge => ({ from: String(random(some.length)), to: String(random(some.length)), name: random(2) ? "name" : undefined, kind: ([undefined, "reply", "refused"] as const)[random(3)] }));
    check(some, ties, round % 2 === 1);
  }
});
