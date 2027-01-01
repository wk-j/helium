import type { ReactNode } from "react";
import type { Attributes } from "./attributes.ts";
import { List } from "./row.tsx";

interface ListAndPageProps extends Attributes {
  /** What the list holds, for screen readers. */
  label: string;
  /** Row and RowGroup. */
  list: ReactNode;
  /** Above the list: Segments, or a SearchField. */
  tools?: ReactNode;
  /** One was chosen, not only the first shown because there is room. Where both do not fit, it takes the place of the list. */
  picked?: boolean;
  /** Leads back to the list there. */
  back?: ReactNode;
  /** At the bottom of the page, always in view. */
  foot?: ReactNode;
  children: ReactNode;
}

/** A list, and beside it what the chosen row opened. It fills the sheet it is on. */
export const ListAndPage = ({ label, list, tools, picked, back, foot, children, ...rest }: ListAndPageProps) => (
  <div {...rest} className="he-list-and-page" data-picked={picked || undefined}>
    <div className="he-list-side">
      {tools && <div className="he-list-tools">{tools}</div>}
      <List label={label}>{list}</List>
    </div>
    <article className="he-opened">
      {back && <div className="he-opened-back">{back}</div>}
      <div className="he-opened-page">{children}</div>
      {foot && <Foot>{foot}</Foot>}
    </article>
  </div>
);

/** The foot of a page. It stays in view at the bottom, and what scrolls behind it fades. */
export const Foot = ({ children, ...rest }: { children: ReactNode } & Attributes) => (
  <>
    <div className="he-room" />
    <footer {...rest} className="he-foot">
      {children}
    </footer>
  </>
);

/** A part of a page with a small title. What is known of it besides is at the right. One that folds shows its title at first. */
export const Part = ({ title, side, folds, children, ...rest }: { title: ReactNode; side?: ReactNode; folds?: boolean; children: ReactNode } & Attributes) =>
  folds ? (
    <details {...rest} className="he-part">
      <summary>{title}</summary>
      {children}
    </details>
  ) : (
    <section {...rest} className="he-part">
      <h2>
        {title}
        {side && <span>{side}</span>}
      </h2>
      {children}
    </section>
  );

/** Things beside each other, or below each other where there is no room. */
export const Pair = ({ children, ...rest }: { children: ReactNode } & Attributes) => (
  <div {...rest} className="he-pair">
    {children}
  </div>
);
