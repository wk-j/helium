import { Actions, type IconPath, Menu, MenuGroup, MenuItem, Switch } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "overlays", title: "MenuGroup", note: "Groups stand beside each other, so that all is in sight, and below each other on a phone. What cannot be done now stays in its place, dimmed. Why is said below it, or once at the foot when it is the same for several." };

const folder: IconPath = "M2.500 12.500V4h3.700l1.500 1.800h5.800v6.700z";
const bin: IconPath = "M3 4.500h10M6.300 4.500V3h3.400v1.500M4.300 4.500l.6 8.500h6.200l.6-8.500";

export default function Demo() {
  const [recording, setRecording] = useState(true);
  return (
    <Actions>
      <Menu label="Session" button="Weekly meeting" align="start" note={recording && "The dimmed ones wait until the recording stops."}>
        <MenuGroup title="This session">
          <MenuItem icon="pen" onClick={() => {}}>
            Rename
          </MenuItem>
          <MenuItem icon="copy" onClick={() => {}}>
            Copy the text
          </MenuItem>
          <MenuItem icon={folder} onClick={() => {}} not={recording}>
            Move to another project
          </MenuItem>
          <MenuItem icon={bin} onClick={() => {}} danger not={recording}>
            Delete it
          </MenuItem>
        </MenuGroup>
        <MenuGroup title="The app">
          <MenuItem icon="plus" onClick={() => {}} not={recording}>
            New session
          </MenuItem>
          <MenuItem icon="download" to="#/overlays" sub="As text, one file for each">
            Save all of them
          </MenuItem>
          <MenuItem icon="lock" not="Only for whoever runs the server">
            Who can see them
          </MenuItem>
          <MenuItem icon="pass" side="0.3 GB" onClick={() => {}}>
            Server is ready
          </MenuItem>
        </MenuGroup>
      </Menu>
      <Switch label="Recording" on={recording} onChange={setRecording} />
    </Actions>
  );
}
