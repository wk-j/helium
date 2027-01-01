import { Actions, Button, ButtonLink } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "actions", title: "Button", note: "A pill in the colour of the next surface. One kind is for what a form is there for, one for what cannot be undone." };

export default function Demo() {
  const [pinned, setPinned] = useState(true);
  return (
    <>
      <Actions>
        <Button>Compare</Button>
        <Button icon="plus">Add check</Button>
        <Button pressed={pinned} onClick={() => setPinned(!pinned)}>
          {pinned ? "Pinned" : "Pin"}
        </Button>
        <ButtonLink to="#/actions">All releases</ButtonLink>
        <Button disabled>Nothing to compare</Button>
      </Actions>
      <Actions>
        <Button kind="main">Save</Button>
        <Button kind="danger">Delete project</Button>
        <Button tone="pass" icon="pass">Pass</Button>
        <Button tone="fail" icon="fail">Fail</Button>
      </Actions>
      <Actions>
        <Button kind="main" large>Save</Button>
        <Button large>Cancel</Button>
      </Actions>
    </>
  );
}
