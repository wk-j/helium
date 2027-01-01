import { Icon, iconNames } from "@wk-j/helium";

export const about = { group: "actions", title: "Icon", note: "Drawn on 16 by 16 with one line, in the colour of the text beside it. Each outcome has one, so that colour is never the only sign." };

export default function Demo() {
  return (
    <ul className="demo-icons">
      {iconNames.map((name) => (
        <li key={name}>
          <Icon name={name} size={20} />
          <code>{name}</code>
        </li>
      ))}
    </ul>
  );
}
