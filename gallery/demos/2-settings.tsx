import { Field, Fields, Input, Segments, TextArea } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "Settings", note: "On a page of settings the names stand beside the controls. On a phone they go above." };

export default function Demo() {
  const [type, setType] = useState("web");
  return (
    <Fields>
      <Field label="Name" beside>
        <Input large defaultValue="Shop" />
      </Field>
      <Field label="Type" beside>
        <Segments label="Type" value={type} onChange={setType} choices={["web", "library", "cli", "mobile"].map((value) => ({ value, label: value }))} />
      </Field>
      <Field label="Metadata" hint="JSON, empty so far" beside>
        <TextArea code placeholder='{"repo": "https://github.com/org/repo"}' />
      </Field>
    </Fields>
  );
}
