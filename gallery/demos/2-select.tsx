import { Avatar, Field, Fields, hueOf, type Option, Select } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "Select", note: "Chooses one of several. Its panel shows what one decides by, and where names are all there is, many are in sight at once. With eight or more one can type. On a phone it is a sheet at the bottom." };

const week = [["Ada Lovelace", 8], ["Grace Hopper", 18], ["Alan Turing", 30], ["Katherine Johnson", 44]] as const;
const people: Option[] = [
  ...week.map(([name, hours]): Option => ({ value: name, name, face: <Avatar name={name} />, sub: `${hours} of 40 h`, full: hours / 40, side: hours > 40 ? `${hours - 40} h too many` : `${40 - hours} h free`, tone: hours > 40 ? "fail" : "soft" })),
  { value: "", name: "No one yet" },
];
const names = ["Shop", "Mail", "Billing", "Search", "Docs", "Mobile", "Reports", "Stock", "Coupons", "Warehouse", "Customers", "Analytics"];
const projects = names.map((name, i): Option => ({ value: name, name, hue: hueOf(i + 1), side: i % 4 ? `${(i * 5) % 7} open` : undefined }));

export default function Demo() {
  const [project, setProject] = useState("Billing");
  const [who, setWho] = useState("Grace Hopper");
  return (
    <Fields columns={2}>
      <Field label="Project">
        <Select label="Project" value={project} onChange={setProject} options={projects} width={580} filter="Find a project" />
      </Field>
      <Field label="Person" hint="Who has the most time comes first">
        <Select label="Person" value={who} onChange={setWho} options={people} width={400} align="end" name="person" />
      </Field>
      <Field label="Environment" error="Choose where it runs">
        <Select label="Environment" value="" onChange={() => {}} options={["Development", "Staging", "Production in Bangkok", "Production in Singapore", "Production in Tokyo"].map((name) => ({ value: name, name }))} placeholder="Choose one" />
      </Field>
      <Field label="Team">
        <Select label="Team" value="Shop" onChange={() => {}} options={projects} disabled />
      </Field>
    </Fields>
  );
}
