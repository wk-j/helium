import { Actions, Button, Field, Fields, Segments, Switch } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "Switch", note: "For what is on or off and applies at once, without Save. All of its line can be pressed. What cannot be changed now says why. In a form that is sent, and to choose several of a list, use Checkbox." };

export default function Demo() {
  const [on, setOn] = useState({ speakers: true, clean: false, summary: false });
  const [saving, setSaving] = useState(false);
  const turn = (key: keyof typeof on) => ({ on: on[key], onChange: (next: boolean) => setOn({ ...on, [key]: next }) });
  return (
    <>
      <Fields>
        <Field label="Language">
          <Segments label="Language" value="en" onChange={() => {}} choices={[{ value: "th", label: "Thai" }, { value: "en", label: "English" }]} />
        </Field>
        <div>
          <Switch label="Tell speakers apart" hint="Each voice gets a name, a colour and a face." {...turn("speakers")} />
          <Switch
            label="Clean up speech"
            hint="Leaves out repeated words. It takes a moment until the server has it."
            on={on.clean}
            busy={saving}
            onChange={(clean) => {
              setOn({ ...on, clean });
              setSaving(true);
              setTimeout(() => setSaving(false), 1200);
            }}
          />
          <Switch label="Translate while people speak" on onChange={() => {}} not="Stop recording to change this" />
        </div>
      </Fields>
      <Actions>
        <Button>Make summary now</Button>
        <Switch label="Automatic summary" {...turn("summary")} />
      </Actions>
    </>
  );
}
