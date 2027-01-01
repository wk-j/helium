import type { Check, Tone } from "@wk-j/helium";

/** All of this is made up. The time stands still, so that the pages always look the same. */
export const now = new Date(2027, 0, 15, 9, 30);
export const day = (d: number, h = 9) => new Date(2027, 0, d, h);

export interface Left {
  name: string;
  tone: Tone;
}
const left = (tone: Tone, ...names: string[]): Left[] => names.map((name) => ({ name, tone }));

export const projects = [
  { name: "Shop", state: "2 failed", tone: "fail", latest: "#77 Totals with several discounts", sub: "15 Jan · 16 runs · 4 left in older runs", left: left("fail", "checkout-totals", "rounding"), note: "release good until 16:22", noteTone: "soft" },
  { name: "Mail", state: "3 blocked", tone: "blocked", latest: "Delivery through the new provider", sub: "12 Jan · 4 runs", left: left("blocked", "queue", "bounce", "spf"), note: "gate failed", noteTone: "fail" },
  { name: "Billing", state: "13 left", tone: "fail", latest: "Upgrade to the next version of the framework", sub: "6 Jan · 3 runs", left: [...left("fail", "sdk-pinned", "images", "clock"), ...left("soft", ...Array.from({ length: 10 }, (_, i) => `part-${i}`))], note: undefined, noteTone: "soft" },
  { name: "Search", state: undefined, tone: "soft", latest: "Thai words without spaces", sub: "14 Jan · 9 runs", left: [...left("blocked", "live-smoke"), ...left("quiet", "security-scan")], note: "release not proven", noteTone: "blocked" },
] as const;

export const done = [
  { name: "Docs", latest: "Links between the pages", sub: "15 Jan · 54 runs" },
  { name: "Mobile", latest: "Offline cart", sub: "11 Jan · 3 runs" },
  { name: "Reports", latest: "Exports in the background", sub: "9 Jan · 5 runs" },
];

export const runs: { key: string; name: string; sub: string; state?: string; tone?: Tone; left: Left[] }[] = [
  { key: "77", name: "Totals with several discounts", sub: "#77 · 15 Jan", state: "2 failed", tone: "fail", left: left("fail", "checkout-totals", "rounding") },
  { key: "75", name: "Refunds in parts", sub: "#75 · 12 Jan", state: "1 failed", tone: "fail", left: left("fail", "refund-twice") },
  { key: "71", name: "The receipt by mail", sub: "#71 · 9 Jan", state: "2 blocked", tone: "blocked", left: left("blocked", "mail-sent", "mail-thai") },
  { key: "65", name: "Stock is kept for ten minutes", sub: "#65 · 5 Jan", left: [] },
  { key: "61", name: "Coupons for one customer", sub: "#61 · 3 Jan", left: [] },
];

export const checks: { key: string; name: string; tone: Tone; state: string; about: string; facts: Check[]; printed: string }[] = [
  {
    key: "checkout-totals",
    name: "The total of several discounts is the sum of its lines",
    tone: "fail",
    state: "failed",
    about: "Catches discounts that are rounded one by one. Two of them on one line gave a total that was 0.01 too low.",
    facts: [
      { name: "$.total", passed: false, expected: "128.40", got: "128.39" },
      { name: "status", passed: true, got: "201" },
      { name: "$.currency", passed: true, got: "THB" },
    ],
    printed: "POST /v1/orders\n  line 1   2 x 49.50   -10%   -5%\n  line 2   1 x 43.76\n  total    128.39",
  },
  {
    key: "rounding",
    name: "ยอดรวมภาษาไทยแสดงทศนิยมสองตำแหน่งทุกกรณี",
    tone: "fail",
    state: "failed",
    about: "จับกรณีที่หน้าใบเสร็จแสดง 128.4 บาท แทน 128.40 บาท",
    facts: [{ name: "text", passed: false, expected: "128.40 บาท", got: "128.4 บาท" }],
    printed: "GET /receipt/1042\n  รวมทั้งสิ้น 128.4 บาท",
  },
  { key: "load", name: "Checkout holds 200 orders a minute", tone: "soft", state: "pending", about: "Runs after the two above have passed.", facts: [], printed: "" },
];

export const passed = [
  { key: "empty-cart", name: "Total of an empty cart is zero", time: "12 ms" },
  { key: "currency", name: "Amounts keep their currency", time: "204 ms" },
  { key: "receipt", name: "The receipt has every line", time: "1.2 s" },
  { key: "tax", name: "Tax is taken after the discount", time: "38 ms" },
  { key: "gift", name: "A gift card covers part of an order", time: "96 ms" },
  { key: "old-orders", name: "Older orders keep their totals", time: "4.3 s" },
];
