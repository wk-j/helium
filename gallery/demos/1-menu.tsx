import { About, Actions, Button, Menu, MenuItem } from "@wk-j/helium";

export const about = { group: "overlays", title: "Menu", note: "Opens below its button and closes by itself: when something else is pressed, with Escape, or when something in it is pressed. To choose one of many, take Select or Picker." };

export default function Demo() {
  return (
    <Actions>
      <Menu label="What to do with the run" button="Run 77" align="start">
        <MenuItem to="#/overlays">Open the page before</MenuItem>
        <MenuItem onClick={() => {}}>Start it again</MenuItem>
        <MenuItem onClick={() => {}} danger>
          Delete it
        </MenuItem>
      </Menu>
      <Menu label="About this run" align="start" width={320}>
        <div className="demo-stack">
          <About
            facts={[
              ["Build", <code key="b">60f871d6</code>],
              ["Started", "24 Dec 05:15"],
              ["Checks", "15"],
            ]}
          />
          <Actions>
            <Button>Pin</Button>
            <Button kind="danger">Delete</Button>
          </Actions>
        </div>
      </Menu>
    </Actions>
  );
}
