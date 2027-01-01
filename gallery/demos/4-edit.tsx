import { ArrowLink, EditInPlace, Prose } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "EditInPlace", note: "Text that becomes a field where it stands. Enter or leaving it saves, Escape does not. When saving is refused it stays open, so nothing typed is lost." };

export default function Demo() {
  const [title, setTitle] = useState("Totals with several discounts");
  const [notes, setNotes] = useState("Each discount is rounded by itself.\nThe sum is then off by 0.01.");
  const [hours, setHours] = useState("1.5");
  const [issue, setIssue] = useState("");
  return (
    <>
      <h4 style={{ fontSize: 20 }}>
        <EditInPlace label="Title" value={title} onSave={setTitle} field={{ required: true, maxLength: 200 }} />
      </h4>
      <EditInPlace label="Description" value={notes} onSave={setNotes} empty="Add a description" lines>
        <Prose>
          {notes.split("\n").map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </Prose>
      </EditInPlace>
      <EditInPlace label="Hours worked" value={hours} onSave={setHours} empty="Add the time worked" field={{ type: "number", min: 0, max: 1000, step: "any" }}>
        <span>{hours} h worked</span>
      </EditInPlace>
      <EditInPlace label="Issue" value={issue} onSave={(next) => (/^#\d+$/.test(next) || next === "" ? setIssue(next) : false)} empty="Add an issue" field={{ placeholder: "#12" }}>
        <ArrowLink to="#/forms">{issue}</ArrowLink>
      </EditInPlace>
    </>
  );
}
