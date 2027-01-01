"use client";
import { type AnchorHTMLAttributes, type ComponentType, createContext, type ReactNode, useContext } from "react";
import { classes } from "./classes.ts";
import { Icon } from "./icon.tsx";

export type LinkProps = { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

/** What every link is made of. Helium sets it to the one of the app's router. */
export const LinkContext = createContext<ComponentType<LinkProps> | "a">("a");

/** A link. All components that lead somewhere use it, so they go through the app's router. */
export function Link({ to, ...rest }: { to: string } & Omit<LinkProps, "href">) {
  const Anchor = useContext(LinkContext);
  return <Anchor {...rest} href={to} />;
}

/** A link that stands alone: words and an arrow. One that leads back has the arrow in front. */
export function ArrowLink({ to, back, className, children, ...rest }: { to: string; back?: boolean; children: ReactNode } & Omit<LinkProps, "href">) {
  return (
    <Link {...rest} to={to} className={classes("he-go", className)} data-back={back || undefined}>
      {back && <Icon name="chevron" />}
      <span>{children}</span>
      {!back && <Icon name="chevron" />}
    </Link>
  );
}
