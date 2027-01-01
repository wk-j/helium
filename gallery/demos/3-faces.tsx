import { Avatar, Menu, MenuGroup, MenuItem } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "overlays", title: "MenuItem with a face", note: "An item can have a face in place of an icon. It can also leave the menu open, to show something else in it: here those who are seldom needed." };

const sun = new URL("../files/sun.svg", import.meta.url).href;
const hill = new URL("../files/hill.svg", import.meta.url).href;
const team = [{ name: "Ada", src: sun }, { name: "Grace", src: hill }, { name: "Alan" }];
const others = [{ name: "สมชาย" }, { name: "Katherine" }];

function People({ who, onChoose }: { who: string; onChoose: (name: string) => void }) {
  const [all, setAll] = useState(false); // it is forgotten when the menu closes
  const items = (people: readonly { name: string; src?: string }[]) =>
    people.map(({ name, src }) => (
      <MenuItem key={name} face={<Avatar name={name} src={src} />} current={name === who} onClick={() => onChoose(name)}>
        {name}
      </MenuItem>
    ));
  if (all) return <MenuGroup title="Seldom here">{items(others)}</MenuGroup>;
  return (
    <MenuGroup title="Who said it">
      {items(team)}
      <MenuItem icon="plus" stays onClick={() => setAll(true)}>
        Somebody else…
      </MenuItem>
    </MenuGroup>
  );
}

export default function Demo() {
  const [who, setWho] = useState("Grace");
  return (
    <Menu label="Who said it" button={who} align="start" width={240}>
      <People who={who} onChoose={setWho} />
    </Menu>
  );
}
