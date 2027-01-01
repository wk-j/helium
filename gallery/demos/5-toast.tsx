import { Actions, Button, Toast } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "overlays", title: "Toast", note: "Says what just happened when that is gone from the page, and lets one take it back. It goes away by itself, but not while a pointer or the focus is on it." };

export default function Demo() {
  const [finished, setFinished] = useState<string>();
  return (
    <>
      <Actions>
        {["Refunds in parts", "The receipt by mail"].map((task) => (
          <Button key={task} disabled={task === finished} onClick={() => setFinished(task)}>
            Finish “{task}”
          </Button>
        ))}
      </Actions>
      <Toast about={finished} onClose={() => setFinished(undefined)} action={<Button onClick={() => setFinished(undefined)}>Undo</Button>}>
        {finished && `“${finished}” is finished.`}
      </Toast>
    </>
  );
}
