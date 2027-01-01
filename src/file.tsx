import type { ReactNode } from "react";
import type { Attributes } from "./attributes.ts";
import { Code } from "./code.tsx";
import { Icon } from "./icon.tsx";
import { Block } from "./surface.tsx";
import { languageOf } from "./syntax.ts";
import { Facts } from "./text.tsx";

interface AnyFile extends Attributes {
  name: string;
  /** What is known of it, such as its size. */
  facts?: ReactNode;
  /** Buttons before those that open and download it, such as one between the source and how it looks. */
  actions?: ReactNode;
  /** What is said when this is not all of it: "The first 64 kB of 2.1 MB". */
  cut?: ReactNode;
  /** Shown in place of the file as it is, such as its Markdown in Prose. */
  children?: ReactNode;
}

/** A page is HTML, and is shown without its scripts. Anything that cannot be shown is "other". */
type Content =
  | { kind: "text"; text: string; /** Where the file is, to open and download it. */ src?: string }
  | { kind: "image" | "video" | "page" | "pdf"; src: string; text?: undefined }
  | { kind: "other"; src?: string; text?: undefined };

export type FileKind = Content["kind"];

/** "1\n2\n3", a number for each line. A break at the very end begins no line. */
function numbersOf(text: string) {
  let numbers = "1";
  for (let n = 2, at = text.indexOf("\n"); at >= 0 && at < text.length - 1; at = text.indexOf("\n", at + 1)) numbers += `\n${n++}`;
  return numbers;
}

/** A single line is wrapped. Several are kept as they are, so that each has its number. */
function Lines({ name, text }: { name: string; text: string }) {
  const numbers = numbersOf(text);
  return (
    <Block>
      <div className="he-file-lines" tabIndex={0} role="region" aria-label={`Content of ${name}`}>
        {numbers !== "1" && (
          <pre className="he-file-numbers" aria-hidden="true">
            {numbers}
          </pre>
        )}
        <pre>
          <Code language={languageOf(name)}>{text}</Code>
        </pre>
      </div>
    </Block>
  );
}

const None = ({ children }: { children: ReactNode }) => (
  <Block>
    <p className="he-file-none">{children}</p>
  </Block>
);

function shownOf(name: string, file: Content) {
  switch (file.kind) {
    case "text":
      return file.text ? <Lines name={name} text={file.text} /> : <None>It is empty.</None>;
    case "image":
      return <img src={file.src} alt={name} />;
    case "video":
      return <video src={file.src} controls aria-label={name} />;
    case "page":
      // Somebody else made it: no script of it runs, and it cannot reach the app.
      return <iframe src={file.src} title={name} sandbox="" />;
    case "pdf":
      // Browsers show no PDF in a sandbox.
      return <iframe src={file.src} title={name} />;
    case "other":
      return <None>It cannot be shown here.</None>;
  }
}

/** A file: its name, what it holds, and the ways to open and download it. Code has colours, by the end of its name. These links are not for the app's router, so they do not go through it. */
export function FileView({ name, facts, actions, cut, children, ...file }: AnyFile & Content) {
  const { kind, text, src, ...rest } = file;
  return (
    <section {...rest} className="he-file">
      <header className="he-file-head">
        <div>
          <h2>{name}</h2>
          {facts && <Facts>{facts}</Facts>}
        </div>
        {(actions || src) && (
          <div className="he-actions">
            {actions}
            {src && (
              <>
                <a className="he-button" href={src} target="_blank" rel="noopener noreferrer">
                  <Icon name="external" />
                  Open
                </a>
                <a className="he-button" href={src} download={name}>
                  <Icon name="download" />
                  Download
                </a>
              </>
            )}
          </div>
        )}
      </header>
      {children ?? shownOf(name, file)}
      {cut && <p className="he-file-cut">{cut}</p>}
    </section>
  );
}
