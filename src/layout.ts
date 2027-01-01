import type { Tone } from "./tone.ts";

/** Something that was checked at a node, or that goes on there now. */
export interface MapCheck {
  key: string;
  tone: Tone;
  name: string;
  /** How it went, such as "1 failed". */
  note?: string;
  title?: string;
  to?: string;
}

export interface MapNode {
  key: string;
  name: string;
  /** Below the name. A line break in it begins another line. */
  sub?: string;
  /** Who uses the system, what decides, or what stores. Without it, it is a part like any other. */
  kind?: "actor" | "gate" | "store";
  /** The name of what it belongs to. Nodes with the same one stand together. */
  group?: string;
  tone?: Tone;
  /** Nothing reached it. It is dotted, and the lines to it are faint. */
  idle?: boolean;
  title?: string;
  to?: string;
  checks?: readonly MapCheck[];
}

export interface MapEdge {
  /** The keys of two nodes. A line to one that is not there is left out. */
  from: string;
  to: string;
  name?: string;
  /** What comes back is dashed, and what was refused ends in a cross. */
  kind?: "reply" | "refused";
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlacedMap {
  width: number;
  height: number;
  groups: (Box & { name: string })[];
  /** In the order of the nodes. The outline is drawn from the corner of its own box. */
  nodes: (Box & { outline: string })[];
  edges: { edge: MapEdge; line: string; head: string; idle: boolean; label?: { x: number; y: number; grouped: boolean } }[];
}

/** A place by how far it is along the way of the map, and across it. */
interface Point {
  along: number;
  across: number;
}

interface Line {
  edge: MapEdge;
  from: number;
  to: number;
}

/** A group with its nodes, or a node without one. */
interface Item {
  group?: string;
  members: number[];
  first: number;
  /** The ranks it reaches over. */
  low: number;
  high: number;
  score: number;
  /** Across the map. */
  size: number;
  start: number;
  /** Between its name and its far edge, for a group. */
  head: number;
  content: number;
  /** Its nodes by rank. */
  stacks: { nodes: number[]; size: number; start: number }[];
}

/* In pixels, and the same as in map.css. Letters count as a little wider than they are, as the font may be another. */
const letter = { name: 8.6, small: 7.2, check: 7.5 };
const least = 92;
const most = 300;
const padding = { x: 14, y: 10 };
const nameHigh = 20;
const subHigh = 16;
const checkHigh = 24;
const notch = 12; // how far the sides of a gate point outwards
const rim = 6; // how high the top of a store is arched
const corners = { actor: 22, part: 14 };
const between = 20; // of nodes beside each other
const groupHead = 32; // where its name stands
const groupPad = 14;
const channel = 14; // from nodes to a line that goes around them
const channelStep = 9; // from that to the next one
const gap = 2 * channel + channelStep + 12; // of ranks, without the names of lines
const margin = 12;

const unseen = /[\p{M}\p{Cf}]/u;
const wide = /[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\u{1F300}-\u{1FAFF}]/u;
function lettersIn(text: string) {
  let count = 0;
  for (const c of text) count += unseen.test(c) ? 0 : wide.test(c) ? 1.7 : 1;
  return count;
}

function sizeOf({ name, sub, kind, checks = [] }: MapNode) {
  const subs = sub?.split("\n") ?? [];
  const words = [
    lettersIn(name) * letter.name,
    ...subs.map((line) => lettersIn(line) * letter.small),
    ...checks.map((check) => 34 + lettersIn(check.name) * letter.check + (check.note ? 10 + lettersIn(check.note) * letter.check : 0)),
  ];
  return {
    width: Math.round(Math.min(most, Math.max(least, ...words)) + 2 * padding.x + (kind === "gate" ? 2 * notch : 0)),
    height: nameHigh + subs.length * subHigh + (checks.length && 2 + checks.length * (checkHigh + 4)) + 2 * padding.y + (kind === "store" ? 3 * rim : 0),
  };
}

const round = (n: number) => Math.round(n * 10) / 10;
const limited = (n: number, low: number, high: number) => Math.min(Math.max(n, low), high);

function outlineOf(kind: MapNode["kind"], { width: w, height: h }: { width: number; height: number }) {
  if (kind === "gate") return `M${notch} 0H${w - notch}L${w} ${h / 2}L${w - notch} ${h}H${notch}L0 ${h / 2}Z`;
  const arc = `A${w / 2} ${rim} 0 0`;
  if (kind === "store") return `M0 ${rim}${arc} 1 ${w} ${rim}V${h - rim}${arc} 1 0 ${h - rim}ZM0 ${rim}${arc} 0 ${w} ${rim}`;
  const r = Math.min(kind === "actor" ? corners.actor : corners.part, h / 2);
  return `M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w} ${r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
}

interface Ranked {
  /** Of each node. */
  rank: number[];
  /** The lines that go back to an earlier rank. */
  back: ReadonlySet<number>;
  /** The nodes as one meets them going along the lines. */
  order: readonly number[];
  /** What each node leads to, and what leads to it. */
  after: readonly number[][];
  before: readonly number[][];
}

/** Each node one rank after the last of those that lead to it. A line that closes a circle counts as if it went the other way. */
function rankNodes(count: number, lines: readonly Line[]): Ranked {
  const lists = () => Array.from({ length: count }, (): number[] => []);
  const out = lists();
  const reached = new Set<number>();
  lines.forEach(({ from, to }, i) => {
    if (from === to) return;
    out[from]!.push(i);
    reached.add(to);
  });
  const weight = (i: number) => (lines[i]!.edge.kind === "reply" ? 2 : lines[i]!.edge.kind === "refused" ? 1 : 0);
  for (const list of out) list.sort((a, b) => weight(a) - weight(b));

  const back = new Set<number>();
  const order: number[] = [];
  const finished: number[] = [];
  const state = new Uint8Array(count); // 1 while its own are visited, then 2
  const visit = (v: number) => {
    state[v] = 1;
    order.push(v);
    for (const i of out[v]!) {
      const w = lines[i]!.to;
      if (state[w] === 0) visit(w);
      else if (state[w] === 1) back.add(i);
    }
    state[v] = 2;
    finished.push(v);
  };
  for (let v = 0; v < count; v++) if (!reached.has(v)) visit(v);
  for (let v = 0; v < count; v++) if (state[v] === 0) visit(v);

  const [after, before] = [lists(), lists()];
  lines.forEach(({ from, to }, i) => {
    if (from === to) return;
    const [a, b] = back.has(i) ? [to, from] : [from, to];
    after[a]!.push(b);
    before[b]!.push(a);
  });
  const rank = new Array<number>(count).fill(0);
  for (const v of finished.toReversed()) for (const w of after[v]!) rank[w] = Math.max(rank[w]!, rank[v]! + 1);
  // What nothing leads to stands right before the nearest of its own, and not far away at the start.
  for (let v = 0; v < count; v++) if (!before[v]!.length && after[v]!.length) rank[v] = Math.max(rank[v]!, Math.min(...after[v]!.map((w) => rank[w]!)) - 1);
  const low = Math.min(...rank);
  return { rank: rank.map((r) => r - low), back, order, after, before };
}

/** The nodes of each rank in the order of those they are tied to, so that few lines cross. */
function orderRanks({ rank, order, after, before }: Ranked) {
  const layers = Array.from({ length: Math.max(...rank) + 1 }, (): number[] => []);
  for (const v of order) layers[rank[v]!]!.push(v);
  const place = new Array<number>(rank.length).fill(0);
  const settle = (layer: number[]) => layer.forEach((v, i) => (place[v] = i));
  layers.forEach(settle);
  const sweep = (layer: number[], tied: readonly number[][]) => {
    const middle = new Map(layer.map((v) => [v, tied[v]!.length ? tied[v]!.reduce((sum, u) => sum + place[u]!, 0) / tied[v]!.length : place[v]!]));
    layer.sort((a, b) => middle.get(a)! - middle.get(b)!);
    settle(layer);
  };
  for (let i = 0; i < 3; i++) {
    for (const layer of layers.slice(1)) sweep(layer, before);
    if (i < 2) for (const layer of layers.slice(0, -1).reverse()) sweep(layer, after);
  }
  return { layers, place };
}

/** A line through points, with round corners. */
function bent(points: readonly { x: number; y: number }[]) {
  const all = points.filter((p, i) => !i || Math.hypot(p.x - points[i - 1]!.x, p.y - points[i - 1]!.y) > 0.5);
  let d = `M${round(all[0]!.x)} ${round(all[0]!.y)}`;
  for (let i = 1; i < all.length - 1; i++) {
    const [a, at, b] = [all[i - 1]!, all[i]!, all[i + 1]!];
    const [back, on] = [Math.hypot(a.x - at.x, a.y - at.y), Math.hypot(b.x - at.x, b.y - at.y)];
    const r = Math.min(12, back / 2, on / 2);
    d += `L${round(at.x + ((a.x - at.x) * r) / back)} ${round(at.y + ((a.y - at.y) * r) / back)}Q${round(at.x)} ${round(at.y)} ${round(at.x + ((b.x - at.x) * r) / on)} ${round(at.y + ((b.y - at.y) * r) / on)}`;
  }
  return `${d}L${round(all.at(-1)!.x)} ${round(all.at(-1)!.y)}`;
}

/** Where a curve that only goes forward is at some way along. */
function onCurve([a, b, c, d]: readonly [Point, Point, Point, Point], along: number): Point {
  const at = (t: number, of: keyof Point) => (1 - t) ** 3 * a[of] + 3 * (1 - t) ** 2 * t * b[of] + 3 * (1 - t) * t ** 2 * c[of] + t ** 3 * d[of];
  let [low, high] = [0, 1];
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (at(middle, "along") < along) low = middle;
    else high = middle;
  }
  return { along: at(low, "along"), across: at(low, "across") };
}

/**
 * Where everything of a system map stands, in pixels. The nodes stand in ranks, from left to right or downwards, each after
 * those that lead to it. A group is one box, no other node lies in it, and no two boxes overlap. The same map is always drawn
 * the same way, and nothing is measured, so that a server can do it, too.
 */
export function placeMap(nodes: readonly MapNode[], edges: readonly MapEdge[], down = false): PlacedMap {
  if (nodes.length === 0) return { width: 0, height: 0, groups: [], nodes: [], edges: [] };
  const indexOf = new Map(nodes.map((node, i) => [node.key, i]));
  const lines = edges.flatMap((edge): Line[] => {
    const [from, to] = [indexOf.get(edge.from), indexOf.get(edge.to)];
    return from === undefined || to === undefined ? [] : [{ edge, from, to }];
  });
  const ranked = rankNodes(nodes.length, lines);
  const { rank, back } = ranked;
  const { layers, place } = orderRanks(ranked);
  const sizes = nodes.map(sizeOf);
  const long = sizes.map((s) => (down ? s.height : s.width));
  const broad = sizes.map((s) => (down ? s.width : s.height));

  // The groups, and the nodes that have none, as they stand beside each other.
  const items: Item[] = [];
  const groups = new Map<string, Item>();
  nodes.forEach(({ group }, v) => {
    const at = rank[v]!;
    const own = group === undefined ? undefined : groups.get(group);
    if (own) {
      own.members.push(v);
      own.low = Math.min(own.low, at);
      own.high = Math.max(own.high, at);
      return;
    }
    const item: Item = { group, members: [v], first: v, low: at, high: at, score: 0, size: broad[v]!, start: 0, head: 0, content: 0, stacks: [] };
    if (group !== undefined) groups.set(group, item);
    items.push(item);
  });
  for (const item of items) item.score = item.members.reduce((sum, v) => sum + (place[v]! + 0.5) / layers[rank[v]!]!.length, 0) / item.members.length;
  items.sort((a, b) => a.score - b.score || a.first - b.first);
  const itemOf = new Array<Item>(nodes.length);
  const inItem = new Array<number>(nodes.length).fill(0);
  const setStack = (stack: Item["stacks"][number], start: number) => {
    stack.start = start;
    for (const v of stack.nodes) {
      inItem[v] = start;
      start += broad[v]! + between;
    }
  };
  const nameOf = (item: Item) => lettersIn(item.group!) * letter.check + 2 * groupPad;
  for (const item of items) {
    for (const v of item.members) itemOf[v] = item;
    if (item.group === undefined) continue;
    item.stacks = Array.from({ length: item.high - item.low + 1 }, (_, i) => {
      const own = item.members.filter((v) => rank[v] === item.low + i).sort((a, b) => place[a]! - place[b]!);
      return { nodes: own, size: own.reduce((sum, v) => sum + broad[v]!, Math.max(0, own.length - 1) * between), start: 0 };
    });
    item.head = down ? groupPad : groupHead;
    item.content = Math.max(...item.stacks.map((s) => s.size), down ? nameOf(item) - 2 * groupPad : 0);
    item.size = item.head + item.content + groupPad;
    for (const stack of item.stacks) setStack(stack, item.head + (item.content - stack.size) / 2);
  }

  // Along the map: each gap has room for the names of the lines in it, and for the edges of groups.
  const [padBefore, padAfter] = [down ? groupHead : groupPad, groupPad];
  const rankLong = layers.map((layer) => Math.max(...layer.map((v) => long[v]!)));
  const [before, after] = [layers.map(() => 0), layers.map(() => 0)];
  for (const item of groups.values()) {
    before[item.low] = padBefore;
    after[item.high] = padAfter;
  }
  const nameRoom = layers.map(() => 0);
  lines.forEach(({ edge, from, to }, i) => {
    if (!edge.name || from === to || back.has(i)) return;
    nameRoom[rank[from]!] = Math.max(nameRoom[rank[from]!]!, (down ? 20 : lettersIn(edge.name) * letter.small + 10) + gap - 12);
  });
  const gaps = layers.map((_, r) => Math.max(gap, nameRoom[r]!) + after[r]! + (before[r + 1] ?? 0));
  const starts = layers.map(() => 0);
  const spread = () => {
    for (let r = 1; r < layers.length; r++) starts[r] = starts[r - 1]! + rankLong[r - 1]! + gaps[r - 1]!;
  };
  spread();
  const ends = (r: number) => starts[r]! + rankLong[r]!;
  // A group is at least as wide as its name.
  if (!down)
    for (const item of groups.values()) {
      const short = nameOf(item) - (ends(item.high) - starts[item.low]! + 2 * groupPad);
      if (short <= 0) continue;
      rankLong[item.high]! += short;
      spread();
    }

  // Across the map: below each other at first, and then each as near to what it is tied to as its neighbours let it.
  const sky = new Array<number | undefined>(layers.length).fill(undefined);
  for (const item of items) {
    for (let r = item.low; r <= item.high; r++) if (sky[r] !== undefined) item.start = Math.max(item.start, sky[r]! + between);
    for (let r = item.low; r <= item.high; r++) sky[r] = item.start + item.size;
  }
  const middle = (v: number) => itemOf[v]!.start + inItem[v]! + broad[v]! / 2;
  /** How far those inside would have to move to be level with those outside that they are tied to. */
  const pull = (isIn: (v: number) => boolean) => {
    let [sum, count] = [0, 0];
    for (const { from, to } of lines) {
      if (isIn(from) === isIn(to)) continue;
      sum += isIn(from) ? middle(to) - middle(from) : middle(from) - middle(to);
      count++;
    }
    return count ? sum / count : 0;
  };
  for (let pass = 0; pass < 8; pass++)
    for (let n = 0; n < items.length; n++) {
      const k = pass % 2 ? items.length - 1 - n : n;
      const item = items[k]!;
      let [low, high] = [-Infinity, Infinity];
      items.forEach((other, j) => {
        if (j === k || other.low > item.high || other.high < item.low) return;
        if (j < k) low = Math.max(low, other.start + other.size + between);
        else high = Math.min(high, other.start - between - item.size);
      });
      if (low <= high) item.start = limited(item.start + pull((v) => itemOf[v] === item), low, high);
      for (const stack of item.stacks)
        if (stack.nodes.length) setStack(stack, limited(stack.start + pull((v) => stack.nodes.includes(v)), item.head, item.head + item.content - stack.size));
    }
  const alongOf = nodes.map((_, v) => starts[rank[v]!]! + (rankLong[rank[v]!]! - long[v]!) / 2);
  const acrossOf = nodes.map((_, v) => itemOf[v]!.start + inItem[v]!);

  // What lies in the way of a line between two ranks, one span after the other.
  const taken = (low: number, high: number, except: readonly Item[] = []) => {
    const spans = [
      ...nodes.flatMap((_, v) => (rank[v]! > low && rank[v]! < high ? [[acrossOf[v]!, acrossOf[v]! + broad[v]!] as [number, number]] : [])),
      ...[...groups.values()].flatMap((item) => (item.high > low && item.low < high && !except.includes(item) ? [[item.start, item.start + item.size] as [number, number]] : [])),
    ].sort((a, b) => a[0] - b[0]);
    const merged: [number, number][] = [];
    for (const span of spans) {
      const last = merged.at(-1);
      if (last && span[0] <= last[1]) last[1] = Math.max(last[1], span[1]);
      else merged.push(span);
    }
    return merged;
  };
  const used = { low: 0, high: 0 };
  /** Around everything in these ranks, on the nearer side. */
  const around = (low: number, high: number, want: number) => {
    const spans = taken(low - 1, high + 1);
    const [a, b] = [spans[0]![0] - channel, spans.at(-1)![1] + channel];
    return want - a < b - want ? a - used.low++ * channelStep : b + used.high++ * channelStep;
  };
  /** The nearest way through the ranks between two nodes. */
  const through = (from: number, to: number, want: number) => {
    const spans = taken(rank[from]!, rank[to]!, [itemOf[from]!, itemOf[to]!]);
    const isFree = (at: number) => spans.every(([a, b]) => at <= a - 6 || at >= b + 6);
    const ways = [want, ...spans.flatMap(([a, b], i) => [a - channel, b + channel, ...(spans[i + 1] ? [(b + spans[i + 1]![0]) / 2] : [])])].filter(isFree);
    return ways.reduce((best, way) => (Math.abs(way - want) < Math.abs(best - want) ? way : best), ways[0]!);
  };
  /** Whether a straight line from one to the other meets nothing. */
  const isClear = (from: number, to: number) => {
    const [a, b] = [ends(rank[from]!), starts[rank[to]!]!];
    const at = (along: number) => middle(from) + ((middle(to) - middle(from)) * (along - a)) / (b - a);
    for (let r = rank[from]! + 1; r < rank[to]!; r++) {
      const [p, q] = [at(starts[r]!), at(ends(r))];
      if (taken(r - 1, r + 1, [itemOf[from]!, itemOf[to]!]).some(([low, high]) => Math.min(p, q) - 6 < high && low < Math.max(p, q) + 6)) return false;
    }
    return true;
  };
  const ways = lines.map(({ from, to }, i) => {
    if (from === to) return;
    const want = (middle(from) + middle(to)) / 2;
    if (back.has(i) || rank[to]! <= rank[from]!) return around(Math.min(rank[from]!, rank[to]!), Math.max(rank[from]!, rank[to]!), want);
    return rank[to]! > rank[from]! + 1 && !isClear(from, to) ? through(from, to, want) : undefined;
  });

  // Where the lines of each side of a node meet it, in the order of where they go.
  const ports = { from: new Map<number, number>(), to: new Map<number, number>() };
  for (const [side, far] of [["from", "to"], ["to", "from"]] as const)
    for (let v = 0; v < nodes.length; v++) {
      const own = lines.flatMap((line, i) => (line[side] === v && line.from !== line.to ? [i] : []));
      const goes = (i: number) => ways[i] ?? middle(lines[i]![far]);
      own.sort((a, b) => goes(a) - goes(b) || a - b);
      own.forEach((i, k) => ports[side].set(i, acrossOf[v]! + broad[v]! * (0.2 + (0.6 * (k + 1)) / (own.length + 1))));
    }
  /** How far the side of a node lies within its box there. */
  const inset = (v: number, across: number) => {
    const half = broad[v]! / 2;
    const edge = half - Math.abs(across - acrossOf[v]! - half);
    const { kind } = nodes[v]!;
    if (kind === "gate") return down ? 0 : notch * (1 - edge / half);
    if (kind === "store") return down ? rim - rim * Math.sqrt(1 - (1 - edge / half) ** 2) : 0;
    const r = Math.min(kind === "actor" ? corners.actor : corners.part, half, long[v]! / 2);
    return edge >= r ? 0 : r - Math.sqrt(r ** 2 - (r - edge) ** 2);
  };

  const xy = ({ along, across }: Point) => (down ? { x: across, y: along } : { x: along, y: across });
  const boxOf = (along: number, across: number, length: number, breadth: number): Box => ({ ...xy({ along, across }), width: down ? breadth : length, height: down ? length : breadth });
  const drawn = lines.map(({ edge, from, to }, i) => {
    const refused = edge.kind === "refused";
    if (from === to) {
      const [side, a, b] = [alongOf[from]! + long[from]!, acrossOf[from]! + broad[from]! * 0.3, acrossOf[from]! + broad[from]! * 0.7];
      const points = [{ along: side, across: a }, { along: side + 32, across: a - 10 }, { along: side + 32, across: b + 10 }, { along: side + 3, across: b }] as const;
      return { points, curved: true, tip: points[3], turn: -1, names: [{ along: side + 30, across: (a + b) / 2 }] };
    }
    const [leaves, meets] = [ports.from.get(i)!, ports.to.get(i)!];
    const start = { along: alongOf[from]! + long[from]! - inset(from, leaves), across: leaves };
    // An arrow ends just before the node, and a cross stands in front of it.
    const end = { along: alongOf[to]! + inset(to, meets) - (refused ? 10 : 3), across: meets };
    const way = ways[i];
    if (way === undefined) {
      const half = (end.along - start.along) / 2;
      const points = [start, { along: start.along + half, across: start.across }, { along: end.along - half, across: end.across }, end] as const;
      const best = Math.min(ends(rank[from]!) + after[rank[from]!]! + (gaps[rank[from]!]! - after[rank[from]!]! - (before[rank[from]! + 1] ?? 0)) / 2, (start.along + end.along) / 2);
      const nameAt = [best];
      for (let by = 6; best - by > start.along + 12 || best + by < end.along - 18; by += 6) nameAt.push(...[best + by, best - by].filter((at) => at > start.along + 12 && at < end.along - 18));
      return { points, curved: true, tip: end, turn: 1, names: nameAt.map((at) => onCurve(points, at)) };
    }
    const turns = rank[to]! <= rank[from]!;
    const out = ends(rank[from]!) + after[rank[from]!]! + (turns ? channel : (gaps[rank[from]!]! - after[rank[from]!]! - before[rank[from]! + 1]!) / 2);
    const into = starts[rank[to]!]! - before[rank[to]!]! - (turns ? channel + 6 : (gaps[rank[to]! - 1]! - after[rank[to]! - 1]! - before[rank[to]!]!) / 2);
    return {
      points: [start, { along: out, across: leaves }, { along: out, across: way }, { along: into, across: way }, { along: into, across: meets }, end],
      curved: false,
      tip: end,
      turn: 1,
      names: [...(turns ? [] : [{ along: out, across: (leaves + way) / 2 }]), ...[1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4].map((t) => ({ along: out + (into - out) * t, across: way }))],
    };
  });

  // Everything as it is seen, and moved so that it begins at the corner.
  const nodeBoxes = nodes.map((_, v) => boxOf(alongOf[v]!, acrossOf[v]!, long[v]!, broad[v]!));
  const groupBoxes = [...groups.values()].map((item) => ({
    name: item.group!,
    ...boxOf(starts[item.low]! - padBefore, item.start, ends(item.high) - starts[item.low]! + padBefore + padAfter, item.size),
  }));
  // The name of a line stands at the first place on it where it covers nothing.
  const covered: Box[] = [...nodeBoxes, ...groupBoxes.map(({ name, x, y }) => ({ x: x + groupPad, y: y + 8, width: lettersIn(name) * letter.check, height: 18 }))];
  const labels = drawn.map(({ names }, i) => {
    const { name } = lines[i]!.edge;
    if (!name) return;
    const width = lettersIn(name) * letter.small + 10;
    const places = names.map((point): Box => {
      const { x, y } = xy(point);
      return { x: x - width / 2, y: y - 10, width, height: 20 };
    });
    const isFree = (a: Box) => covered.every((b) => a.x >= b.x + b.width || b.x >= a.x + a.width || a.y >= b.y + b.height || b.y >= a.y + a.height);
    const label = places.find(isFree) ?? places[0]!;
    covered.push(label);
    return label;
  });
  const all: Box[] = [...nodeBoxes, ...groupBoxes, ...labels.filter((l) => l !== undefined), ...drawn.flatMap((d) => d.points.map((p) => ({ ...xy(p), width: 0, height: 0 })))];
  const [left, top] = [Math.min(...all.map((b) => b.x)) - margin, Math.min(...all.map((b) => b.y)) - margin];
  const moved = <B extends { x: number; y: number }>(b: B): B => ({ ...b, x: round(b.x - left), y: round(b.y - top) });
  const shownGroups = groupBoxes.map(moved);
  return {
    width: Math.ceil(Math.max(...all.map((b) => b.x + b.width)) - left + margin),
    height: Math.ceil(Math.max(...all.map((b) => b.y + b.height)) - top + margin),
    groups: shownGroups,
    nodes: nodeBoxes.map((box, v) => ({ ...moved(box), outline: outlineOf(nodes[v]!.kind, sizes[v]!) })),
    edges: drawn.map(({ points, curved, tip, turn }, i) => {
      const { edge, from, to } = lines[i]!;
      const p = points.map((point) => moved(xy(point)));
      const { x, y } = moved(xy(tip));
      const wing = (along: number, across: number) => {
        const d = xy({ along: along * turn, across });
        return `${round(x + d.x)} ${round(y + d.y)}`;
      };
      const label = labels[i] && moved(labels[i]);
      const at = label && { x: round(label.x + label.width / 2), y: round(label.y + label.height / 2) };
      return {
        edge,
        line: curved ? `M${p[0]!.x} ${p[0]!.y}C${p[1]!.x} ${p[1]!.y} ${p[2]!.x} ${p[2]!.y} ${p[3]!.x} ${p[3]!.y}` : bent(p),
        head: edge.kind === "refused" ? `M${wing(-4.5, -4.5)}L${wing(4.5, 4.5)}M${wing(-4.5, 4.5)}L${wing(4.5, -4.5)}` : `M${wing(-6, -4.5)}L${x} ${y}L${wing(-6, 4.5)}`,
        idle: Boolean(nodes[from]!.idle || nodes[to]!.idle),
        label: at && { ...at, grouped: shownGroups.some((g) => at.x > g.x && at.x < g.x + g.width && at.y > g.y && at.y < g.y + g.height) },
      };
    }),
  };
}
