"use client";
import { useMemo } from "react";
import type { Attributes } from "./attributes.ts";
import { type Language, tokensOf } from "./syntax.ts";

interface CodeProps extends Attributes {
  /** Without it, it is shown as it is. */
  language?: Language;
  children: string;
}

/** Code, with a colour for each kind of word. Put it in Printed, or in a pre; Command and FileView have it inside. */
export function Code({ language, children, ...rest }: CodeProps) {
  const tokens = useMemo(() => tokensOf(children, language), [children, language]);
  return (
    <code {...rest} className="he-code">
      {tokens.map(({ kind, text }, i) =>
        kind ? (
          <span key={i} data-token={kind}>
            {text}
          </span>
        ) : (
          text
        ),
      )}
    </code>
  );
}
