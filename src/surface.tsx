import type { ReactNode } from "react";
import type { Attributes } from "./attributes.ts";
import { Link } from "./link.tsx";
import type { Tone } from "./tone.ts";

interface CardProps extends Attributes {
  /** Makes all of it a link. */
  to?: string;
  title?: string;
  children: ReactNode;
}

/** Something on a sheet that stands for itself, such as a project. */
export const Card = ({ to, title, children, ...rest }: CardProps) =>
  to === undefined ? (
    <div {...rest} className="he-card" title={title}>
      {children}
    </div>
  ) : (
    <Link {...rest} className="he-card" to={to} title={title}>
      {children}
    </Link>
  );

/** Cards beside each other, as many as there is room for. */
export const Cards = ({ small, label, children, ...rest }: { small?: boolean; label?: string; children: ReactNode } & Attributes) => (
  <ul {...rest} className="he-cards" data-small={small || undefined} aria-label={label}>
    {children}
  </ul>
);

interface SummaryCardProps extends Attributes {
  to: string;
  /** In full, what the card has no room for. */
  title?: string;
  name: ReactNode;
  /** At the right of the name. */
  state?: ReactNode;
  tone?: Tone;
  /** The latest of what it holds. */
  latest?: ReactNode;
  sub?: ReactNode;
  /** At the bottom: faces at the left, a note at the right. */
  faces?: ReactNode;
  note?: ReactNode;
  noteTone?: Tone;
}

/** A card of Cards that sums something up in one look: how it is, its latest, and who is left. */
export const SummaryCard = ({ to, title, name, state, tone = "soft", latest, sub, faces, note, noteTone = "soft", ...rest }: SummaryCardProps) => (
  <li>
    <Link {...rest} className="he-card he-summary" to={to} title={title}>
      <span className="he-summary-name">{name}</span>
      {state && (
        <strong className="he-summary-state" data-tone={tone}>
          {state}
        </strong>
      )}
      {latest && <span className="he-summary-latest">{latest}</span>}
      {sub && <span className="he-summary-sub">{sub}</span>}
      {(faces || note) && (
        <span className="he-summary-foot">
          {faces}
          {note && (
            <span className="he-summary-note" data-tone={noteTone}>
              {note}
            </span>
          )}
        </span>
      )}
    </Link>
  </li>
);

/** What was sent, printed or came back, set into what it is on. One with a tone has a line of it at its left. */
export const Well = ({ title, tone, children, ...rest }: { title?: string; tone?: Tone; children: ReactNode } & Attributes) => (
  <div {...rest} className="he-well" data-tone={tone}>
    {title && <h3>{title}</h3>}
    {children}
  </div>
);

/** Several parts as one shape: what went wrong, what was checked, and what was printed. */
export const Block = ({ children, ...rest }: { children: ReactNode } & Attributes) => (
  <div {...rest} className="he-block">
    {children}
  </div>
);

/** What went wrong, in words. Without a tone it is an error of the page, and is read out. */
export const Problem = ({ tone, children, ...rest }: { tone?: Tone; children: ReactNode } & Attributes) => (
  <p {...rest} className="he-problem" data-tone={tone ?? "fail"} role={tone ? undefined : "alert"}>
    {children}
  </p>
);

/** Something to say in place of a page: that there is nothing yet, or that it was not found. */
export const Notice = ({ title, children, ...rest }: { title: string; children?: ReactNode } & Attributes) => (
  <div {...rest} className="he-notice">
    <h2>{title}</h2>
    {children}
  </div>
);

/** Appears only when loading takes long enough to notice. */
export const Loading = ({ children = "Loading…", ...rest }: { children?: ReactNode } & Attributes) => (
  <p {...rest} className="he-loading" role="status">
    {children}
  </p>
);
