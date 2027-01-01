"use client";
import { type CSSProperties, useId } from "react";
import type { Attributes } from "./attributes.ts";

interface AvatarProps extends Attributes {
  name: string;
  /** Where their picture is. Without one, it is the first letter of the name. */
  src?: string;
  size?: number;
}

/** A Thai vowel that is written before its consonant is not the letter that a name begins with. */
const firstLetter = /(?![เ-ไ])[\p{L}\p{N}]/u;

/** A person, by the picture they chose. What is not a person, and chooses nothing, has a Face. Their name stands beside it. */
export const Avatar = ({ name, src, size = 28, ...rest }: AvatarProps) => (
  <span {...rest} className="he-avatar" style={{ "--he-size": `${size}px` } as CSSProperties} title={name} aria-hidden="true">
    {src ? <img src={src} alt="" draggable={false} /> : (firstLetter.exec(name)?.[0] ?? name.slice(0, 1)).toUpperCase()}
  </span>
);

/** Several people, each a little over the one before, and how many more there are. */
export function Avatars({ of, most = 4, size = 22, ...rest }: { of: readonly Pick<AvatarProps, "name" | "src">[]; most?: number; size?: number } & Attributes) {
  const names = of.map(({ name }) => name).join(", ");
  return (
    <span {...rest} className="he-avatars" role="img" aria-label={names} title={names}>
      {of.slice(0, most).map(({ name, src }, i) => (
        <Avatar key={i} name={name} src={src} size={size} />
      ))}
      {of.length > most && <small>+{of.length - most}</small>}
    </span>
  );
}

export interface AvatarChoice extends Attributes {
  value: string;
  label: string;
  /** Without it, it is the letter of the name. */
  src?: string;
}

interface AvatarChoicesProps extends Attributes {
  label: string;
  /** Whose picture it will be. */
  name: string;
  value: string;
  onChange: (value: string) => void;
  choices: readonly AvatarChoice[];
  size?: number;
}

/** Lets one choose a picture. They are radio buttons, so the arrow keys go through them. */
export function AvatarChoices({ label, name, value, onChange, choices, size = 40, ...rest }: AvatarChoicesProps) {
  const group = useId();
  return (
    <div {...rest} className="he-avatar-choices" role="radiogroup" aria-label={label}>
      {choices.map(({ value: own, label: says, src, ...attributes }) => (
        <label key={own} {...attributes} title={says}>
          <input type="radio" name={group} aria-label={says} checked={own === value} onChange={() => onChange(own)} />
          <Avatar name={name} src={src} size={size} />
        </label>
      ))}
    </div>
  );
}
