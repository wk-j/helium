import { List, More, Row } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "lists", title: "More", note: "The end of a list that goes on. With auto it brings more by itself as one comes near. At the last it only says why that is not all." };

export default function Demo() {
  const [shown, setShown] = useState(3);
  const [busy, setBusy] = useState(false);
  const bring = () => {
    setBusy(true);
    setTimeout(() => {
      setShown(shown + 3);
      setBusy(false);
    }, 700);
  };
  return (
    <List label="Runs">
      {Array.from({ length: shown }, (_, i) => (
        <Row key={i} to="#/lists" name={`Run ${213 - i}`} side={`${15 - i} Jan`} />
      ))}
      <li>{shown < 9 ? <More onMore={bring} busy={busy}>{busy ? "Loading…" : `Show 3 more of ${213 - shown}`}</More> : <More>The newest 9 are shown. Search to find older ones.</More>}</li>
    </List>
  );
}
