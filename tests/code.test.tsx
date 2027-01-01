import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { Code, Command, FileView, type Language } from "../src/index.ts";
import { languageOf, tokensOf } from "../src/syntax.ts";

const samples: Record<Language, string> = {
  tsx: 'import { App } from "./app.tsx";\nconst half = total / 2 / n; // not a pattern\nexport default () => <App<Of> key={`a${half > 1 ? "b" : 0}`} on>So {list.map((x) => <i>{x}</i>)} &amp; more</App>;\n',
  ts: "const pick = <T,>(of: readonly T[], at = 0xff) => of[at]!;\ntype Word = 'a' | `b${string}`; /* open",
  js: "const found = text.match(/[/\"]+/g) ?? [];\nif (a < b) ok();",
  json: '{ "total": 128.40, "lines": ["a\\"b", -1e3], "paid": true, "by": null }',
  html: '<!doctype html>\n<!-- note -->\n<script src="/look.js">const a = 1 < 2;</script>\n<style>p { color: red; }</style>\n<p hidden class=x>1 &lt; 2</p>',
  css: '@media (min-width: 801px) {\n  .he-row:hover > a { --at: 50%; color: light-dark(#fff, red) !important; }\n}\n/* end */',
  sh: '# first\ncurl -fsSL "$URL" | sh\nif [ -f ./a ]; then KEY=1 npm run dev --port 80; fi\nargon push \\\n  --name x\n',
  yaml: '# all\non:\n  push: { branches: [main] }\nsteps:\n  - name: Build it\n    run: bun run build\n    retries: 3\n',
  toml: '[server]\nport = 8080 # http\nname = "argon"\n',
};
/** What is coloured, as "kind word". */
const coloured = (text: string, language: Language) => tokensOf(text, language).flatMap(({ kind, text: word }) => (kind && kind !== "mark" ? [`${kind} ${word.trim()}`] : []));

describe("what was taken apart is still the same text", () => {
  // As when only the beginning of a file is shown.
  test.each(Object.entries(samples))("%s, wherever it is cut off", (language, text) => {
    for (let end = 0; end <= text.length; end++) {
      const part = text.slice(0, end);
      expect(tokensOf(part, language as Language).map((token) => token.text).join("")).toBe(part);
    }
  });
});

describe("each kind of word is found", () => {
  test("an element, its attributes, and the text in it", () => {
    expect(coloured('<Helium link="a">if {"b"} is new</Helium>', "tsx")).toEqual(["name Helium", "key link", 'string "a"', 'string "b"', "name Helium"]);
    // Also with types, and after what looks like one.
    expect(coloured("const a = b < c; return <List<Of> key={1} />;", "tsx")).toEqual(["keyword const", "keyword return", "name List", "key key", "value 1"]);
    expect(coloured("<T>(of: T) => new Map<T, number>()", "tsx")).toEqual(["name T", "name T", "keyword new", "name Map", "name T"]);
  });
  test("a division and a regular expression", () => {
    expect(coloured("a / b / c", "js")).toEqual([]);
    expect(coloured('text.replace(/"[/]/g, "")', "js")).toEqual(["name replace", 'value /"[/]/g', 'string ""']);
  });
  test("code in a text, and a text in that", () => {
    expect(coloured("`a ${f(`b`)} c`", "ts")).toEqual(["string `a", "name f", "string `b`", "string c`"]);
  });
  test("a word that is a keyword only in some places", () => {
    expect(coloured('import { type A, from } from "b"', "ts")).toEqual(["keyword import", "keyword type", "name A", "keyword from", 'string "b"']);
    expect(coloured("it.default = { type: 1, of }", "ts")).toEqual(["value 1"]);
  });
  test("a field of JSON and what it has", () => {
    expect(coloured(samples.json, "json")).toEqual(['key "total"', "value 128.40", 'key "lines"', 'string "a\\"b"', "value -1e3", 'key "paid"', "value true", 'key "by"', "value null"]);
  });
  test("HTML, and the languages in it", () => {
    expect(coloured(samples.html, "html")).toEqual(["comment <!doctype html>", "comment <!-- note -->", "name script", "key src", 'string "/look.js"', "keyword const", "value 1", "value 2", "name script", "name style", "key color", "name style", "name p", "key hidden", "key class", "string x", "value &lt;", "name p"]);
  });
  test("a command, its options, and the line it goes on in", () => {
    expect(coloured(samples.sh, "sh")).toEqual(["comment # first", "name curl", "key -fsSL", 'string "$URL"', "name sh", "keyword if", "key -f", "keyword then", "key KEY", "key --port", "keyword fi", "name argon", "key --name"]);
    expect(coloured("if grep -q a b; then echo if; fi", "sh")).toEqual(["keyword if", "name grep", "key -q", "keyword then", "name echo", "keyword fi"]);
  });
  test("styles and settings", () => {
    expect(coloured(samples.css, "css")).toEqual(["keyword @media", "key min-width", "value 801px", "name .he-row", "key --at", "value 50%", "key color", "name light-dark", "value #fff", "keyword !important", "comment /* end */"]);
    expect(coloured(samples.yaml, "yaml")).toEqual(["comment # all", "key on", "key push", "key branches", "key steps", "key name", "key run", "key retries", "value 3"]);
    expect(coloured(samples.toml, "toml")).toEqual(["name [server]", "key port", "value 8080", "comment # http", "key name", 'string "argon"']);
  });
});

test("the end of a name tells the language", () => {
  expect(["a.ts", "b.test.tsx", "C.JSON", "d.svg", "e.yml", "f.txt", "json", "g.constructor"].map(languageOf)).toEqual(["ts", "tsx", "json", "html", "yaml", undefined, "json", undefined]);
});

test("without a language, and when it is very long, code is one text", () => {
  const parts = (text: string, language?: Language) => render(<Code language={language}>{text}</Code>).container.querySelectorAll("span").length;
  expect([parts("const a = 1;"), parts("const a = 1;", "ts"), parts("const a = 1;\n".repeat(5000), "ts")]).toEqual([0, 4, 0]);
});

test("a word can be drawn in another way, with its colour or without one", () => {
  const { container } = render(<Code language="json" show={(text) => text.split(/(\$)/).map((part, i) => (i % 2 ? <b key={i}>hidden</b> : part))}>{'{"a": "$", $}'}</Code>);
  expect([container.textContent, [...container.querySelectorAll("b")].map((b) => b.parentElement!.dataset.token)]).toEqual(['{"a": "hidden", hidden}', ["string", undefined]]);
});

test("a command and a file show their code in colours", () => {
  const found = (shown: React.ReactElement) => [...render(shown).container.querySelectorAll("[data-token]")].map((word) => word.textContent);
  expect(found(<Command language="sh">argon push --all</Command>)).toEqual(["argon", "--all"]);
  expect(found(<FileView name="a.json" kind="text" text={'{"a": 1}'} />)).toEqual(["{", '"a"', ":", "1", "}"]);
  expect(found(<FileView name="a.log" kind="text" text={'{"a": 1}'} />)).toEqual([]);
});
