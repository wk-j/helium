import { About, Actions, Button, Menu, MenuItem } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "overlays", title: "Menu", note: "Opens below its button and closes by itself: when something else is pressed, with Escape, or when a choice is made." };

export default function Demo() {
  const [blueprint, setBlueprint] = useState("All blueprints");
  return (
    <Actions>
      <Menu label="Blueprint" button={blueprint} align="start">
        {["All blueprints", "Release gate", "Nightly", "Security scan"].map((name) => (
          <MenuItem key={name} current={name === blueprint} onClick={() => setBlueprint(name)}>
            {name}
          </MenuItem>
        ))}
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
