import { Actions, Button, Checkbox, Field, Fields, Input, Segments, TextArea } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "Field", note: "A label, a control and what is said about it. The control needs no id: the field ties them together, for a screen reader, too." };

export default function Demo() {
  const [slug, setSlug] = useState("Shop API");
  const [severity, setSeverity] = useState("blocker");
  const wrong = /[^a-z0-9-]/.test(slug);
  return (
    <>
      <Fields columns={2}>
        <Field label="Name" hint="As people say it">
          <Input defaultValue="Shop" />
        </Field>
        <Field label="Slug" error={wrong && "Only small letters, digits and hyphens"} hint="Part of every address">
          <Input value={slug} onChange={(event) => setSlug(event.target.value)} />
        </Field>
        <Field label="Severity">
          <Segments label="Severity" value={severity} onChange={setSeverity} choices={[{ value: "blocker", label: "Stops the gate" }, { value: "warning", label: "Only warns" }]} />
        </Field>
        <Field label="Until">
          <Input type="date" defaultValue="2027-01-30" />
        </Field>
      </Fields>
      <Field label="Reason">
        <TextArea placeholder="Why it may stay" />
      </Field>
      <Checkbox defaultChecked>Only for build 60f871d6</Checkbox>
      <Actions>
        <Button kind="main">Waive</Button>
        <Button>Cancel</Button>
      </Actions>
    </>
  );
}
