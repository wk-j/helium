import { Actions, Avatar, AvatarChoices, type Option, Picker } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "creatures", title: "Avatar", note: "A person, by the picture they chose, or else by the first letter of their name. It also stands before a name in a Picker." };

const pictures: Record<string, string> = {
  sun: new URL("../files/sun.svg", import.meta.url).href,
  hill: new URL("../files/hill.svg", import.meta.url).href,
  boat: new URL("../files/boat.svg", import.meta.url).href,
};
const choices = [{ value: "", label: "Letter" }, ...Object.entries(pictures).map(([value, src]) => ({ value, label: value, src }))];

export default function Demo() {
  const [picture, setPicture] = useState("sun");
  const [who, setWho] = useState("ada");
  const people: Option[] = [
    { value: "ada", name: "Ada Lovelace", side: "12 h free", face: <Avatar name="Ada Lovelace" src={pictures[picture]} /> },
    { value: "somchai", name: "สมชาย ใจดี", side: "4 h free", face: <Avatar name="สมชาย ใจดี" /> },
    { value: "grace", name: "Grace Hopper", side: "6 h too many", tone: "fail", face: <Avatar name="Grace Hopper" src={pictures.boat} /> },
  ];
  return (
    <>
      <AvatarChoices label="Your picture" name="Ada Lovelace" value={picture} onChange={setPicture} choices={choices} />
      <Actions>
        <Picker label="Who does it" value={who} onChange={setWho} options={people} width={320} filter="Filter people" none="Nobody has this name." />
      </Actions>
    </>
  );
}
