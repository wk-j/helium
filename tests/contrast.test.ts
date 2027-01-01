import { describe, expect, test } from "bun:test";
import { themes } from "../src/look.tsx";

/** What applies in a theme: what it sets itself, and below that what Paper does. */
const css = await Bun.file(new URL("../src/themes.css", import.meta.url)).text();
const blocks = [...css.matchAll(/\n {2}([^{}@]+)\{([^}]*)\}/g)].map(([, selector, body]) => ({
  selector: selector!,
  colours: new Map([...body!.matchAll(/--color-([\w-]+): light-dark\((#\w{6}), (#\w{6})\)/g)].map(([, name, light, dark]) => [name!, { light: light!, dark: dark! }])),
}));
const coloursOf = (theme: string) => new Map(blocks.filter((b) => /\[data-theme\]\s*$/.test(b.selector) || b.selector.includes(`"${theme}"`)).flatMap((b) => [...b.colours]));

type Rgb = [number, number, number];
const linear = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as Rgb;
const luminance = ([r, g, b]: Rgb) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const contrast = (a: Rgb, b: Rgb) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
};
/** color-mix(in oklab, a share%, b), as the large button has it in the dark. */
function mix(a: Rgb, b: Rgb, share: number): Rgb {
  const lab = ([r, g, b]: Rgb): Rgb => {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const [p, q] = [lab(a), lab(b)];
  const [L, A, B] = p.map((v, i) => v * share + q[i]! * (1 - share)) as Rgb;
  const [l, m, s] = [(L + 0.3963377774 * A + 0.2158037573 * B) ** 3, (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, (L - 0.0894841775 * A - 1.291485548 * B) ** 3];
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

/** How much of its hue a word of code has. */
const share = Number(/--he-read: (\d+)%/.exec(await Bun.file(new URL("../src/code.css", import.meta.url)).text())![1]) / 100;

const surfaces = ["bg-canvas", "bg-surface-low", "bg-surface", "bg-well", "bg-neutral"];
const tones = ["pass", "fail", "blocked", "quiet", "running"];

describe.each([...themes])("%s", (theme) => {
  const colours = coloursOf(theme);
  const least = theme === "contrast" ? 7 : 4.5;
  test.each(["light", "dark"] as const)("text can be read on whatever it lies on, %s", (mode) => {
    const at = (name: string) => linear(colours.get(name)![mode]);
    const pairs = [
      ...["text-primary", "text-secondary", ...tones.map((tone) => `status-${tone}-text`)].flatMap((text) => surfaces.map((surface) => [text, surface] as const)),
      ...tones.flatMap((tone) => [`status-${tone}-text`, "text-primary"].map((text) => [text, `status-${tone}-bg`] as const)),
    ];
    const weak = pairs.map(([text, on]) => ({ text, on, contrast: contrast(at(text), at(on)) })).filter((p) => p.contrast < least);
    expect(weak).toEqual([]);

    // A hue never colours words, so it has to be seen as a shape.
    const faint = [1, 2, 3, 4, 5, 6].flatMap((hue) => surfaces.map((on) => ({ hue, on, contrast: contrast(at(`hue-${hue}`), at(on)) }))).filter((p) => p.contrast < (theme === "contrast" ? 4.5 : 3));
    expect(faint).toEqual([]);

    // Only in code it does, mixed with the colour of the text.
    const unread = [1, 2, 3, 4, 6].flatMap((hue) => ["bg-well", "bg-surface", "bg-surface-low"].map((on) => ({ hue, on, contrast: contrast(mix(at(`hue-${hue}`), at("text-primary"), share), at(on)) }))).filter((p) => p.contrast < least);
    expect(unread).toEqual([]);

    const press = mode === "light" ? at("status-running-text") : mix(at("status-running-line"), linear("#14003a"), 0.6);
    expect(contrast(press, [1, 1, 1])).toBeGreaterThanOrEqual(4.5);
  });
});
