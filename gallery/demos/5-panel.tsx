import { Actions, Avatar, Button, Log, type LogLine, Panel, TextArea } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "overlays", title: "Panel", note: "For what one works on beside the page, which stays in use: in a corner of the window, or along the bottom of the page. Escape closes it while the focus is in it. A Log in prose holds what was said and done." };

const said: LogLine[] = [
  { key: 1, at: "9:12", text: "Make tasks of the notes from Monday." },
  {
    key: 2,
    at: "9:13",
    text: (
      <>
        Added <a href="#/overlays">Totals with several discounts</a> for <Avatar name="Ada" size={18} /> Ada
      </>
    ),
  },
  { key: 3, at: "9:13", text: "The third note names nobody who is in this project.", tone: "quiet" },
];

export default function Demo() {
  const [corner, setCorner] = useState(false);
  const [wide, setWide] = useState(false);
  return (
    <>
      <Actions>
        <Button aria-expanded={corner} onClick={() => setCorner(!corner)}>
          Agent
        </Button>
        <Button aria-expanded={wide} onClick={() => setWide(!wide)}>
          Edit the task
        </Button>
      </Actions>
      <Panel open={corner} onClose={() => setCorner(false)} title="Agent" status="Working" tools={<Button>Stop</Button>} foot={<TextArea aria-label="Message" placeholder="Say what to change" rows={1} autoFocus />}>
        <Log prose lines={said} />
      </Panel>
      <Panel wide open={wide} onClose={() => setWide(false)} title="Totals with several discounts" foot={<Button kind="main">Mark as finished</Button>}>
        <p>Each discount is rounded by itself, so the sum is off by 0.01.</p>
      </Panel>
    </>
  );
}
