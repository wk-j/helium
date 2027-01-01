/** Takes code apart into the words that a colour tells from each other. It only looks at their shape, so code that is cut off or wrong is still shown whole. */

/** `name` is what something is called: a tag, a type, a function, a command. `key` is what a value is given to: an attribute, a field, an option. */
export type TokenKind = "comment" | "keyword" | "string" | "value" | "name" | "key" | "mark";

export interface Token {
  /** Without it, it is the text in between. */
  kind?: TokenKind;
  text: string;
}

/** Puts tokens together. What belongs to one kind and follows each other becomes one. */
class Tokens {
  readonly all: Token[] = [];
  put(text: string, kind?: TokenKind) {
    const last = this.all.at(-1);
    if (last && last.kind === kind) last.text += text;
    else if (text) this.all.push({ kind, text });
  }
}

/** What the text goes on with at a place. The expression has to be sticky. */
const at = (pattern: RegExp, text: string, place: number) => {
  pattern.lastIndex = place;
  return pattern.exec(text)?.[0];
};

/** Of these, the first that fits is taken. What none of them fits stays as it is. None looks further than it has to: a file can be one long line. */
type Rules = readonly (readonly [kind: TokenKind | undefined, pattern: RegExp])[];

const byRules = (rules: Rules) => (text: string) => {
  const tokens = new Tokens();
  for (let place = 0; place < text.length; ) {
    let found: string | undefined;
    let kind: TokenKind | undefined;
    for (const [is, pattern] of rules) {
      found = at(pattern, text, place);
      if (found) {
        kind = is;
        break;
      }
    }
    found ||= text[place]!;
    tokens.put(found, kind);
    place += found.length;
  }
  return tokens.all;
};

const quoted = /"(?:[^"\\\n]|\\[^])*"?|'(?:[^'\\\n]|\\[^])*'?/y;
const blockComment = /\/\*[^]*?(?:\*\/|$)/y;

const json = byRules([
  ["key", /"(?:[^"\\\n]|\\.)*"(?=\s*:)/y],
  ["string", quoted],
  ["comment", blockComment],
  ["comment", /\/\/.*/y],
  ["value", /-?\d[\w.+-]*|(?:true|false|null)\b/y],
  ["mark", /[{}[\],:]+/y],
  [undefined, /\s+|\w+/y],
]);

const css = byRules([
  ["comment", blockComment],
  ["string", quoted],
  ["keyword", /@[\w-]+|!important\b/y],
  ["key", /--[\w-]+|[a-zA-Z-][\w-]*(?=\s*:(?:[^;{}]{0,400}[;}]|[^;{}()]{0,80}\)))/y],
  ["name", /[.#][a-zA-Z_-][\w-]*(?=[^;{}]{0,400}\{)|[a-zA-Z-][\w-]*(?=\()/y],
  ["value", /#[\da-fA-F]{3,8}\b|[+-]?(?:\d*\.)?\d+(?:%|[a-zA-Z]+)?/y],
  ["mark", /[{}();:,>+~*=[\]]+/y],
  [undefined, /\s+|[\w-]+/y],
]);

/** Where a command begins: at a line that does not continue the one before, or after what joins or leads to one. */
const begins = String.raw`(?<=(?:(?<!\\\n)^|[|;&(]|\b(?:if|then|elif|else|do|while|until|!) )[ \t]*)`;
const sh = byRules([
  ["comment", /(?<=^|\s)#.*/my],
  ["string", /"(?:[^"\\]|\\[^])*"?|'[^']*'?/y],
  ["value", /\$(?:\{[^}\n]*\}|\w+|[@#?*$!-])/y],
  ["keyword", new RegExp(String.raw`(?:${begins}(?:if|then|elif|else|fi|for|while|until|do|done|case|esac|function|export|local|return)|(?<=\bfor \w+ )in)(?![\w-])`, "my")],
  ["key", /\b[A-Za-z_]\w*(?==)/y],
  ["name", new RegExp(`${begins}[\\w./~-]+`, "my")],
  ["key", /(?<=\s)--?[a-zA-Z][\w-]*/y],
  ["mark", /[|&;<>()]+|\\$/my],
  [undefined, /[ \t]+|[\w./:@-]+/y],
]);

const yaml = byRules([
  ["comment", /(?<=^|\s)#.*/my],
  ["mark", /^(?:---|\.\.\.)$/my],
  ["key", /(?<=^[ \t]*(?:- +){0,4}|\{(?:[^{}\n]{0,80},)? *)(?:"[^"\n]*"|'[^'\n]*'|[^\s#"'&*!|>%@`{}[\],:-][^\n:#]{0,80})(?=:(?:\s|$))/my],
  ["string", quoted],
  ["value", /(?<=[:,[-][ \t]+|\[)(?:true|false|null|~|-?\d[\w.+-]*)(?=[ \t]*(?:$|[,\]}#]))/my],
  ["name", /(?<=\s)[&*!][\w./-]+/y],
  ["mark", /(?<=^[ \t]*(?:- +){0,4})-(?=\s)|(?<=\S):(?=\s|$)|[{}[\],]|[|>][+-]?$/my],
  [undefined, /[ \t]+|\w+/y],
]);

const toml = byRules([
  ["comment", /#.*/y],
  ["name", /^[ \t]*\[\[?[^\]\n]*\]\]?/my],
  ["string", /"""[^]*?(?:"""|$)|'''[^]*?(?:'''|$)/y],
  ["key", /(?<=^[ \t]*|[{,][ \t]*)[\w."'-]+(?=[ \t]*=)/my],
  ["string", quoted],
  ["value", /(?:true|false|inf|nan)\b|[+-]?\d[\w.:+-]*/y],
  ["mark", /[{}[\],=]+/y],
  [undefined, /\s+|\w+/y],
]);

function html(text: string) {
  const tokens = new Tokens();
  let place = 0;
  const take = (pattern: RegExp, kind?: TokenKind) => {
    const found = at(pattern, text, place);
    if (found) {
      tokens.put(found, kind);
      place += found.length;
    }
    return found;
  };
  while (place < text.length) {
    if (take(/<!--[^]*?(?:-->|$)|<[!?][^>]*>?/y, "comment") || take(/&#?\w+;/y, "value") || take(/[^<&]+/y)) continue;
    const opens = take(/<\/?(?=[a-zA-Z])/y, "mark");
    if (!opens) {
      take(/[^]/y);
      continue;
    }
    const name = take(/[^\s/>]+/y, "name");
    while (place < text.length && !take(/\/?>/y, "mark")) {
      if (take(/\s+/y)) continue;
      if (take(/=/y, "mark")) take(/\s*(?:"[^"]*"?|'[^']*'?|[^\s>]+)/y, "string");
      else if (!take(/[^\s=>/]+/y, "key")) take(/[^]/y, "mark");
    }
    // What is in these two is another language.
    const inside = opens === "<" && (name === "script" || name === "style") && at(name === "script" ? /[^]*?(?=<\/script|$)/y : /[^]*?(?=<\/style|$)/y, text, place);
    if (inside) {
      for (const token of (name === "script" ? js : css)(inside)) tokens.put(token.text, token.kind);
      place += inside.length;
    }
  }
  return tokens.all;
}

const words = (list: string) => new Set(list.split(" "));
const keywords = words("await break case catch class const continue debugger default delete do else enum export extends finally for function if implements import in instanceof interface let new return super switch this throw try typeof var void while with yield");
/** These are also names that one gives, so they only count where something follows that belongs to them. */
const sometimes = words("abstract as async declare from get infer is keyof namespace of override private protected public readonly satisfies set static type unique");
const literals = words("true false null undefined NaN Infinity");
/** After any other word something has come to its end, so that what follows is no regular expression, and no element either. */
const leads = words("await case default delete do else export extends in instanceof new return throw typeof void yield");

const script = (hasElements: boolean) => (text: string) => {
  const tokens = new Tokens();
  /** What one is in: the braces of code, a `template`, a tag, or what lies between two tags. */
  const inside: ("{" | "`" | "<" | "</" | "between")[] = [];
  let place = 0;
  /** Something ended just before, so that < is "less than" and / divides. */
  let ended = false;
  const take = (pattern: RegExp, kind?: TokenKind) => {
    const found = at(pattern, text, place);
    if (found) {
      tokens.put(found, kind);
      place += found.length;
    }
    return found;
  };
  /** `<T>(of: T) => …` begins like an element, but is never closed. */
  const isElement = () => {
    const name = at(/<(?:[a-zA-Z][\w.:-]*(?=[\s/<>])(?!\s+extends\b)|(?=>))/y, text, place)?.slice(1);
    return name !== undefined && (!/^<[A-Z]\w*>\(/.test(text.slice(place, place + name.length + 3)) || text.includes(`</${name}>`, place));
  };
  const tag = (end: "<" | "</") => {
    take(/<\/?/y, "mark");
    take(/[\w.:-]+/y, "name");
    take(/<[^<>]*>/y); // its type arguments
    inside.push(end);
  };

  while (place < text.length) {
    const where = inside.at(-1);

    if (where === "`") {
      if (take(/(?:[^`\\$]|\\[^]|\$(?!\{))+/y, "string")) continue;
      if (take(/\$\{/y, "mark")) {
        inside.push("{");
        ended = false;
      } else if (take(/`/y, "string") || take(/[^]/y, "string")) {
        inside.pop();
        ended = true;
      }
      continue;
    }

    if (where === "between") {
      if (take(/[^<{]+/y)) continue;
      if (take(/\{/y, "mark")) {
        inside.push("{");
        ended = false;
      } else tag(text[place + 1] === "/" ? "</" : "<");
      continue;
    }

    if (where === "<" || where === "</") {
      if (take(/\s+/y) || take(/[\w:-]+/y, "key") || take(/=/y, "mark") || take(/"[^"]*"?|'[^']*'?/y, "string") || take(blockComment, "comment")) continue;
      if (take(/\{/y, "mark")) {
        inside.push("{");
        ended = false;
        continue;
      }
      const closes = take(/\/>|>/y, "mark");
      if (!closes) {
        take(/[^]/y, "mark");
        continue;
      }
      inside.pop();
      if (closes === ">" && where === "<") inside.push("between");
      else if (where === "</" && inside.at(-1) === "between") inside.pop();
      ended = true;
      continue;
    }

    if (take(/\s+/y) || take(/\/\/.*/y, "comment") || take(blockComment, "comment")) continue;
    if (take(quoted, "string") || take(/0[xob][\da-f_]+n?|(?:\d[\d_]*\.?|\.(?=\d))[\d_]*(?:e[+-]?\d+)?n?/iy, "value") || (!ended && take(/\/(?![*/])(?:[^/\\\n[]|\\.|\[(?:[^\]\\\n]|\\.){0,200}\]){1,400}\/[a-z]*/y, "value"))) {
      ended = true;
      continue;
    }
    if (take(/`/y, "string")) {
      inside.push("`");
      continue;
    }
    const word = at(/[\p{ID_Start}$_][\p{ID_Continue}$]*/uy, text, place);
    if (word) {
      const isMember = text[place - 1] === "." && text[place - 2] !== ".";
      place += word.length;
      const isField = isMember || (word !== "default" && at(/\??:(?!:)/y, text, place) !== undefined);
      const isKeyword = !isField && (keywords.has(word) || (sometimes.has(word) && at(/\s+(?=[\p{ID_Start}$_"'`{[*(<])/uy, text, place) !== undefined));
      if (isKeyword) tokens.put(word, "keyword");
      else if (!isField && literals.has(word)) tokens.put(word, "value");
      else tokens.put(word, (!isMember && /^\p{Lu}/u.test(word)) || at(/(?:\?\.)?(?:<[^<>()]*>)?\(/y, text, place) !== undefined ? "name" : undefined);
      ended = !isKeyword || !(leads.has(word) || sometimes.has(word));
      continue;
    }
    if (hasElements && !ended && text[place] === "<" && isElement()) {
      tag("<");
      continue;
    }
    if (take(/\{/y, "mark")) {
      inside.push("{");
      ended = false;
    } else if (take(/\}/y, "mark")) {
      if (where === "{") inside.pop();
      ended = true;
    } else {
      const mark = take(/=>|[)\]]|[^]/y, "mark")!;
      ended = mark === ")" || mark === "]";
    }
  }
  return tokens.all;
};
const js = script(true);

const languages = { css, html, js, json, sh, toml, ts: script(false), tsx: js, yaml };

export type Language = keyof typeof languages;

const endings: Record<string, Language> = {
  bash: "sh", cjs: "js", css: "css", cts: "ts", htm: "html", html: "html", js: "js", json: "json", jsonc: "json", jsx: "js", mjs: "js", mts: "ts",
  sh: "sh", svg: "html", toml: "toml", ts: "ts", tsx: "tsx", webmanifest: "json", xml: "html", yaml: "yaml", yml: "yaml", zsh: "sh",
};

/** What a file is written in, by the end of its name. */
export const languageOf = (name: string): Language | undefined => {
  const ending = name.slice(name.lastIndexOf(".") + 1).toLowerCase();
  return Object.hasOwn(endings, ending) ? endings[ending] : undefined;
};

/** Longer text has no colours: each word of it would be an element of the page. */
const most = 50_000;

export const tokensOf = (text: string, language: Language | undefined): readonly Token[] => (language === undefined || text.length > most ? [{ text }] : languages[language](text));
