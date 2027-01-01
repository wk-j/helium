"use client";
import type { ReactNode } from "react";
import type { Attributes } from "./attributes.ts";
import { Icon } from "./icon.tsx";
import { Link } from "./link.tsx";
import { goThroughRows, useCurrentInView } from "./row.tsx";
import type { Tone } from "./tone.ts";

interface ShellProps extends Attributes {
  brand: ReactNode;
  /** Beside the brand, such as LiveStatus. */
  status?: ReactNode;
  /** Tabs, for an app whose projects have their own views. The bar then lies on the desk, and the sheet begins with the views and the actions. */
  tabs?: ReactNode;
  /** The name of what is open. A page without one says its name on the sheet, with PageHead. With tabs it is only read out, as the open one shows it. */
  title?: ReactNode;
  /** The title is a sentence, so it may take two lines. */
  long?: boolean;
  /** Above the title on a phone, where the sidebar is not there: leads to what the page belongs to. */
  up?: ReactNode;
  search?: ReactNode;
  /** At the right end of the bar, such as LookMenu. */
  tools?: ReactNode;
  views?: ReactNode;
  /** What can be done with what is open, at the right of the views. */
  actions?: ReactNode;
  /** A Sidebar. */
  sidebar?: ReactNode;
  /** On a phone the sidebar is below the page instead of gone. For a page about all that is in it. */
  sidebarBelow?: boolean;
  /** The next page takes long to load. */
  busy?: boolean;
  children: ReactNode;
}

/** What stays while pages change: the bar at the top, the list at the side, and the sheet with the page. */
export const Shell = ({ brand, status, tabs, title, long, up, search, tools, views, actions, sidebar, sidebarBelow, busy, children, ...rest }: ShellProps) => {
  const name = (
    <>
      {up && <div className="he-up">{up}</div>}
      {title && (
        <h1 className={tabs ? "he-only-read" : "he-title"} data-long={long || undefined} title={typeof title === "string" ? title : undefined}>
          {title}
        </h1>
      )}
    </>
  );
  return (
    <div {...rest} className="he-app" data-tabs={tabs ? "" : undefined} data-sidebar={sidebar ? (sidebarBelow ? "below" : "beside") : undefined} data-views={views || actions ? "" : undefined} aria-busy={busy || undefined}>
      <header className="he-top">
        <div className="he-places">
          {brand}
          {status}
        </div>
        <div className="he-bar">
          {tabs ?? name}
          {search}
          {tools && <div className="he-tools">{tools}</div>}
        </div>
        {(tabs || views || actions) && (
          <div className="he-view-row">
            {tabs && name}
            {views}
            {actions && <div className="he-view-actions">{actions}</div>}
          </div>
        )}
      </header>
      <div className="he-layout">
        {sidebar}
        <main className="he-sheet">{children}</main>
      </div>
    </div>
  );
};

/** The name of the app, and its sign. */
export const Brand = ({ to, name, icon, ...rest }: { to: string; name: string; icon?: ReactNode } & Attributes) => (
  <Link {...rest} to={to} className="he-brand">
    {icon}
    {name}
  </Link>
);

export interface Crumb {
  name: ReactNode;
  /** Without it, it only says where one is. */
  to?: string;
}

/** What the page lies in, from the outermost to itself. For an app without a Sidebar: beside the brand, as the status of Shell, or above a page. */
export const Crumbs = ({ label = "Where this page is", of, ...rest }: { label?: string; of: readonly Crumb[] } & Attributes) => (
  <nav {...rest} className="he-crumbs" aria-label={label}>
    <ol>
      {of.map(({ name, to }, i) => {
        const current = i === of.length - 1 ? "page" : undefined;
        return (
          <li key={i}>
            {i > 0 && <Icon name="chevron" size={12} />}
            {to === undefined ? <span aria-current={current}>{name}</span> : <Link to={to} aria-current={current}>{name}</Link>}
          </li>
        );
      })}
    </ol>
  </nav>
);

interface LiveStatusProps extends Attributes {
  state: "live" | "paused" | "connecting" | "offline";
  children: ReactNode;
  onClick?: () => void;
  to?: string;
  /** Where it leads is the open page. */
  current?: boolean;
  title?: string;
}

/** Whether the page is told of what changes. It can be a button that stops the page, or lead to a page of what happens now. */
export function LiveStatus({ state, children, onClick, to, current, title, ...rest }: LiveStatusProps) {
  const common = { ...rest, className: "he-live", "data-state": state, title, children: <span role="status">{children}</span> };
  if (to !== undefined) return <Link to={to} {...common} aria-current={current ? "page" : undefined} />;
  return onClick ? <button type="button" {...common} onClick={onClick} /> : <span {...common} />;
}

/** The ways to look at what is open. */
export const Views = ({ label, children, ...rest }: { label: string; children: ReactNode } & Attributes) => (
  <nav {...rest} className="he-views" aria-label={label}>
    {children}
  </nav>
);

interface ViewProps extends Attributes {
  to: string;
  current?: boolean;
  /** A count, or how things are there in a word. */
  note?: ReactNode;
  tone?: Tone;
  /** It cannot be opened now, and why, for a pointer resting on it. */
  not?: string | false;
  children: ReactNode;
}

/** One of Views. */
export function View({ to, current, note, tone, not, children, ...rest }: ViewProps) {
  const shown = (
    <>
      {children}
      {note !== undefined && (
        <span className="he-view-note" data-tone={tone}>
          {note}
        </span>
      )}
    </>
  );
  if (not) return <a {...rest} role="link" aria-disabled title={not}>{shown}</a>;
  return <Link {...rest} to={to} aria-current={current ? "page" : undefined}>{shown}</Link>;
}

/** What the open page is one of, such as the runs of a project. Put Row in it; the chosen one runs into the sheet. */
export function Sidebar({ label, title, to, children, ...rest }: { label: string; title?: ReactNode; to?: string; children: ReactNode } & Attributes) {
  const list = useCurrentInView<HTMLElement>();
  const name = title && (to === undefined ? <h2>{title}</h2> : <h2><Link to={to}>{title}</Link></h2>);
  return (
    <nav {...rest} ref={list} className="he-sidebar" aria-label={label} onKeyDown={goThroughRows}>
      {name}
      <ul>{children}</ul>
    </nav>
  );
}
