import { Actions, Avatars, Button, Checkbox, type IconPath, List, Menu, MenuItem, moved, Row } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "lists", title: "Row with tools", note: "What can be done with a row, besides opening it, is in a menu at its end. It is always there, so that one also finds it without a mouse. To do it with several, give each row a box: then pressing a row chooses it. One that cannot be chosen now is dimmed, and says why when a pointer rests on it." };

const folder: IconPath = "M2.500 12.500V4h3.700l1.500 1.800h5.800v6.700z";
const bin: IconPath = "M3 4.500h10M6.300 4.500V3h3.400v1.500M4.300 4.500l.6 8.500h6.200l.6-8.500";
const team = [{ name: "Ada", src: new URL("../files/sun.svg", import.meta.url).href }, { name: "Grace", src: new URL("../files/hill.svg", import.meta.url).href }, { name: "Alan" }, { name: "สมชาย" }, { name: "Katherine" }];
const first = [
  { name: "Weekly meeting with Acme", begins: "So the release goes out on Thursday", at: "29 Dec, 53 min", who: team },
  { name: "ปรับระบบ API และ UI ให้เสถียรขึ้นก่อนปีใหม่", begins: "เปลี่ยนแค่บางส่วนก่อนดีไหม", at: "28 Dec, 1 h 9 min", who: team.slice(1, 4) },
  { name: "Interview with the new designer", begins: "Tell me about the last thing you made", at: "28 Dec, 41 min", who: team.slice(0, 2) },
  { name: "Notes on the way home", begins: "Remember to ask about the contract", at: "now", who: team.slice(0, 1), recorded: true },
];
const choosable = (sessions: typeof first) => sessions.filter(({ recorded }) => !recorded);

export default function Demo() {
  const [sessions, setSessions] = useState(first);
  const [open, setOpen] = useState(first[0]!.name);
  const [chosen, setChosen] = useState<ReadonlySet<string>>();
  const without = (names: ReadonlySet<string>) => {
    setSessions(sessions.filter(({ name }) => !names.has(name)));
    setChosen(undefined);
  };
  return (
    <div>
      <div className="demo-head">
        {chosen ? (
          <Checkbox
            checked={chosen.size > 0 && chosen.size === choosable(sessions).length}
            some={chosen.size > 0 && chosen.size < choosable(sessions).length}
            onChange={(event) => setChosen(new Set(event.target.checked ? choosable(sessions).map(({ name }) => name) : []))}
          >
            {chosen.size ? `${chosen.size} of ${sessions.length} chosen` : "Choose all"}
          </Checkbox>
        ) : (
          <strong>Sessions</strong>
        )}
        {chosen ? (
          <Actions>
            <Button icon={bin} kind="danger" disabled={chosen.size === 0} onClick={() => without(chosen)}>
              Delete
            </Button>
            <Button onClick={() => setChosen(undefined)}>Done</Button>
          </Actions>
        ) : (
          <Button onClick={() => setChosen(new Set())}>Choose</Button>
        )}
      </div>
      <List label="Sessions">
        {sessions.map(({ name, begins, at, who, recorded }, i) => (
          <Row
            key={name}
            name={name}
            sub={begins}
            side={at}
            onClick={() => setOpen(name)}
            current={name === open}
            not={chosen && recorded && "It is being recorded"}
            chosen={chosen?.has(name)}
            onChoose={chosen && ((on) => setChosen(new Set(on ? [...chosen, name] : [...chosen].filter((it) => it !== name))))}
            tools={
              <Menu label={`More for ${name}`} width={220}>
                <MenuItem icon={folder} onClick={() => setSessions(moved(sessions, i, 0))} not={i === 0 && "It is the first one"}>
                  Move to the top
                </MenuItem>
                <MenuItem icon={bin} danger onClick={() => without(new Set([name]))} not={recorded && "It is being recorded"}>
                  Delete
                </MenuItem>
              </Menu>
            }
          >
            <Avatars of={who} />
          </Row>
        ))}
      </List>
      {sessions.length < first.length && (
        <Actions>
          <Button onClick={() => setSessions(first)}>Bring all back</Button>
        </Actions>
      )}
    </div>
  );
}
