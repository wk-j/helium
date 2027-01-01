import { Button, Dialog, Field, Input } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "overlays", title: "Before deleting", note: "A dialog says what goes, and that it does not come back. For what holds much, the name has to be typed." };

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const close = () => {
    setOpen(false);
    setTyped("");
  };
  return (
    <>
      <Button kind="danger" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <Dialog
        open={open}
        onClose={close}
        onSubmit={() => typed === "shop" && close()}
        title="Delete Shop?"
        foot={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button kind="danger" type="submit" disabled={typed !== "shop"}>
              Delete project
            </Button>
          </>
        }
      >
        <div className="demo-stack">
          <p>
            Its 16 runs go with it, and their files. <strong>This cannot be undone.</strong>
          </p>
          <Field label="Type shop to confirm">
            <Input value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} />
          </Field>
        </div>
      </Dialog>
    </>
  );
}
