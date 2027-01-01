import type { ReactNode } from "react";
import type { Attributes } from "./attributes.ts";
import { classes } from "./classes.ts";
import { Icon } from "./icon.tsx";
import type { Tone } from "./tone.ts";

interface LeadProps extends Attributes {
  /** What the page found, as a sentence: "8 of 12 issues still have something left". */
  title: ReactNode;
  as?: "h1" | "h2";
  /** At the right of it. */
  actions?: ReactNode;
  /** The numbers behind it, in one line. Its parts stand a little apart, so what belongs together goes into a span. */
  children?: ReactNode;
}

/** What a page says first. */
export const Lead = ({ title, as: Heading = "h1", actions, children, ...rest }: LeadProps) => (
  <header {...rest} className="he-lead">
    <div>
      <Heading>{title}</Heading>
      {children && <p>{children}</p>}
    </div>
    {actions && <div className="he-actions">{actions}</div>}
  </header>
);

/** The name of a page that has none in the bar at its top, and what one can do or where one can go. */
export const PageHead = ({ title, children, ...rest }: { title: ReactNode; children?: ReactNode } & Attributes) => (
  <header {...rest} className="he-page-head">
    <h1>{title}</h1>
    {children}
  </header>
);

/** A word with an icon, in a colour that says the same. */
export const Pill = ({ tone, children, ...rest }: { tone: Tone; children: ReactNode } & Attributes) => (
  <span {...rest} className="he-pill" data-tone={tone}>
    <Icon name={tone} size={12} />
    {children}
  </span>
);

/** A name that is only worth a mention, such as an environment. */
export const Tag = ({ children, ...rest }: { children: ReactNode } & Attributes) => (
  <span {...rest} className="he-tag">
    {children}
  </span>
);

/** Words in the colour of an outcome. */
export const Said = ({ tone, children, ...rest }: { tone: Tone; children: ReactNode } & Attributes) => (
  <strong {...rest} className="he-said" data-tone={tone}>
    {children}
  </strong>
);

/** What came of something one did, such as "Saved", beside its button. Let it stand there empty before, so that it is read out when it says something. */
export const Outcome = ({ tone = "pass", children, ...rest }: { tone?: Tone; children?: ReactNode } & Attributes) => (
  <span {...rest} className="he-outcome" role="status" data-tone={tone}>
    {children && (
      <>
        <Icon name={tone} />
        {children}
      </>
    )}
  </span>
);

/** What else is known of something, in a line below its name. */
export const Facts = ({ children, ...rest }: { children: ReactNode } & Attributes) => (
  <p {...rest} className="he-facts">
    {children}
  </p>
);

/** Names with their values, such as what is known of a finding. */
export const About = ({ facts, ...rest }: { facts: readonly (readonly [name: string, value: ReactNode])[] } & Attributes) => (
  <dl {...rest} className="he-about">
    {facts.map(([name, value]) => (
      <div key={name}>
        <dt>{name}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

/** What is said beside a button or at the foot of a page, and a note on it. A live one is read out when it changes. */
export const Caption = ({ title, note, live, ...rest }: { title: ReactNode; note?: ReactNode; live?: boolean } & Attributes) => (
  <p {...rest} className="he-caption" aria-live={live ? "polite" : undefined}>
    <strong>{title}</strong>
    {note && <span>{note}</span>}
  </p>
);

/** Numbers beside each other. */
export const Stats = ({ children, ...rest }: { children: ReactNode } & Attributes) => (
  <dl {...rest} className="he-stats">
    {children}
  </dl>
);

/** A number, what it counts, and what to compare it with. */
export const Stat = ({ value, label, note, tone, ...rest }: { value: ReactNode; label: string; note?: ReactNode; tone?: Tone } & Attributes) => (
  <div {...rest} data-tone={tone}>
    <dt>{label}</dt>
    <dd>{value}</dd>
    {note && <dd>{note}</dd>}
  </div>
);

/** Written text, such as rendered Markdown. A note is as large as the text around it, a document has larger headings. */
export const Prose = ({ document, children, ...rest }: { document?: boolean; children: ReactNode } & Attributes) => (
  <div {...rest} className={classes("he-prose", document && "he-prose--document")}>
    {children}
  </div>
);
