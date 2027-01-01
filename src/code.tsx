"use client";
import { Fragment, type ReactNode, useMemo } from "react";
import type { Attributes } from "./attributes.ts";
import { type Language, tokensOf } from "./syntax.ts";

interface CodeProps extends Attributes {
  /** Without it, it is shown as it is. */
  language?: Language;
  /** Draws the text of a word, where something in it is not to stand there as it is, such as a secret. */
  show?: (text: string) => ReactNode;
  children: string;
}

/** Code, with a colour for each kind of word. Put it in Printed, or in a pre; Command and FileView have it inside. */
export function Code({ language, show = (text) => text, children, ...rest }: CodeProps) {
  const tokens = useMemo(() => tokensOf(children, language), [children, language]);
  return (
    <code {...rest} className="he-code">
      {tokens.map(({ kind, text }, i) =>
        kind ? (
          <span key={i} data-token={kind}>
            {show(text)}
          </span>
        ) : (
          <Fragment key={i}>{show(text)}</Fragment>
        ),
      )}
    </code>
  );
}
