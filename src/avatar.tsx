"use client";
import { type CSSProperties, type ReactElement, useId } from "react";
import type { Attributes } from "./attributes.ts";

/** Pictures that go together, each by a name to keep it by. No other set has one of the same name. */
export type AvatarSet = Readonly<Record<string, ReactElement>>;

interface AvatarProps extends Attributes {
  name: string;
  /** Where their picture is, or one from a set, such as scenes.moon. Without one, it is the first letter of the name. */
  src?: string | ReactElement;
  size?: number;
}

/** A Thai vowel that is written before its consonant is not the letter that a name begins with. */
const firstLetter = /(?![เ-ไ])[\p{L}\p{N}]/u;

/** A person, by the picture they chose. What is not a person, and chooses nothing, has a Face. Their name stands beside it. */
export const Avatar = ({ name, src, size = 28, ...rest }: AvatarProps) => (
  <span {...rest} className="he-avatar" style={{ "--he-size": `${size}px` } as CSSProperties} title={name} aria-hidden="true">
    {!src ? (firstLetter.exec(name)?.[0] ?? name.slice(0, 1)).toUpperCase() : typeof src === "string" ? <img src={src} alt="" draggable={false} /> : src}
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
  src?: string | ReactElement;
}

export interface AvatarChoiceGroup {
  name: string;
  choices: readonly AvatarChoice[];
}

/** The pictures of a set, to choose from. What is chosen is the name of one. */
export const choicesOf = (set: AvatarSet): AvatarChoice[] => Object.entries(set).map(([value, src]) => ({ value, label: value, src }));

interface AvatarChoicesProps extends Attributes {
  label: string;
  /** Whose picture it will be. */
  name: string;
  value: string;
  onChange: (value: string) => void;
  /** Or groups of them, which stand below each other. */
  choices: readonly AvatarChoice[] | readonly AvatarChoiceGroup[];
  size?: number;
}

const isGrouped = (choices: AvatarChoicesProps["choices"]): choices is readonly AvatarChoiceGroup[] => choices[0] !== undefined && "choices" in choices[0];

/** Lets one choose a picture. They are radio buttons, so the arrow keys go through them, from one group into the next. */
export function AvatarChoices({ label, name, value, onChange, choices, size = 40, ...rest }: AvatarChoicesProps) {
  const id = useId();
  const draw = ({ value: own, label: says, src, ...attributes }: AvatarChoice) => (
    <label key={own} {...attributes} title={says}>
      <input type="radio" name={id} aria-label={says} checked={own === value} onChange={() => onChange(own)} />
      <Avatar name={name} src={src} size={size} />
    </label>
  );
  const isGroups = isGrouped(choices);
  return (
    <div {...rest} className="he-avatar-choices" role="radiogroup" aria-label={label} data-groups={isGroups || undefined}>
      {isGroups
        ? choices.map((group, i) => (
            <div key={group.name} role="group" aria-labelledby={`${id}-${i}`}>
              <span id={`${id}-${i}`}>{group.name}</span>
              {group.choices.map(draw)}
            </div>
          ))
        : choices.map(draw)}
    </div>
  );
}
