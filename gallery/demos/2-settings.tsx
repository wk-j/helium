import { Actions, Button, Field, Fields, Input, Outcome, Segments, TextArea } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "Settings and Outcome", note: "On a page of settings the names stand beside the controls. On a phone they go above. The button is busy while it saves, and what came of it is said beside it, until something is changed." };

export default function Demo() {
  const [type, setType] = useState("web");
  const [name, setName] = useState("Shop");
  const [state, setState] = useState<"" | "saving" | "saved" | "failed">("");
  const save = () => {
    setState("saving");
    setTimeout(() => setState(name ? "saved" : "failed"), 1200);
  };
  return (
    <Fields>
      <Field label="Name" beside>
        <Input
          large
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setState("");
          }}
        />
      </Field>
      <Field label="Type" beside>
        <Segments label="Type" value={type} onChange={setType} choices={["web", "library", "cli", "mobile"].map((value) => ({ value, label: value }))} />
      </Field>
      <Field label="Metadata" hint="JSON, empty so far" beside>
        <TextArea code placeholder='{"repo": "https://github.com/org/repo"}' />
      </Field>
      <Actions>
        <Button kind="main" large busy={state === "saving"} onClick={save}>
          {state === "saving" ? "Saving…" : "Save"}
        </Button>
        <Outcome tone={state === "failed" ? "fail" : "pass"}>{state === "saved" ? "Saved" : state === "failed" && "A project needs a name"}</Outcome>
      </Actions>
    </Fields>
  );
}
