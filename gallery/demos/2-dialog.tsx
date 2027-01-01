import { Button, Dialog, Field, Fields, Input } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "overlays", title: "Dialog", note: "Only for what has to be answered first. The browser keeps the keyboard inside, and gives it back when it closes." };

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const close = () => setOpen(false);
  return (
    <>
      <Button icon="plus" onClick={() => setOpen(true)}>
        New project
      </Button>
      <Dialog
        open={open}
        onClose={close}
        onSubmit={close}
        title="New project"
        foot={
          <>
            <p>It can be renamed later.</p>
            <Button onClick={close}>Cancel</Button>
            <Button kind="main" type="submit" disabled={!name}>
              Create
            </Button>
          </>
        }
      >
        <Fields>
          <Field label="Name">
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <Field label="Repository" hint="Empty when there is none">
            <Input placeholder="https://github.com/org/repo" />
          </Field>
        </Fields>
      </Dialog>
    </>
  );
}
