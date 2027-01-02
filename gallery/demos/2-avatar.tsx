import { Actions, Avatar, AvatarChoices, choicesOf, type Option, patterns, Picker, scenes } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "creatures", title: "Avatar", note: "A person, by the picture they chose, or else by the first letter of their name. It is one of their own, such as Grace has here, or from a set. It also stands before a name in a Picker." };

const pictures = { ...scenes, ...patterns };
const choices = [
  { name: "Letter", choices: [{ value: "", label: "Letter" }] },
  { name: "Scenes", choices: choicesOf(scenes) },
  { name: "Patterns", choices: choicesOf(patterns) },
];
const boat = new URL("../files/boat.svg", import.meta.url).href;

export default function Demo() {
  const [picture, setPicture] = useState("moon");
  const [who, setWho] = useState("ada");
  const people: Option[] = [
    { value: "ada", name: "Ada Lovelace", side: "12 h free", face: <Avatar name="Ada Lovelace" src={pictures[picture]} /> },
    { value: "somchai", name: "สมชาย ใจดี", side: "4 h free", face: <Avatar name="สมชาย ใจดี" /> },
    { value: "grace", name: "Grace Hopper", side: "6 h too many", tone: "fail", face: <Avatar name="Grace Hopper" src={boat} /> },
  ];
  return (
    <>
      <AvatarChoices label="Your picture" name="Ada Lovelace" value={picture} onChange={setPicture} choices={choices} />
      <Actions>
        <Picker label="Who does it" value={who} onChange={setWho} options={people} width={320} />
      </Actions>
    </>
  );
}
