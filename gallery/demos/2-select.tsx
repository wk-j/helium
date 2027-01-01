import { Avatar, Field, Fields, hueOf, type Option, type OptionGroup, Select } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "Select", note: "Chooses one of several. Its panel shows what one decides by, and where names are all there is, many are in sight at once. Options can come in groups, which stand beside each other. With eight or more one can type. On a phone it is a sheet at the bottom." };

const week = [["Ada Lovelace", 8], ["Grace Hopper", 18], ["Alan Turing", 30], ["Katherine Johnson", 44]] as const;
const people: Option[] = [
  ...week.map(([name, hours]): Option => ({ value: name, name, face: <Avatar name={name} />, sub: `${hours} of 40 h`, full: hours / 40, side: hours > 40 ? `${hours - 40} h too many` : `${40 - hours} h free`, tone: hours > 40 ? "fail" : "soft" })),
  { value: "", name: "No one yet" },
];
const names = ["Shop", "Mail", "Billing", "Search", "Docs", "Mobile", "Reports", "Stock", "Coupons", "Warehouse", "Customers", "Analytics"];
const projects = names.map((name, i): Option => ({ value: name, name, hue: hueOf(i + 1), side: i % 4 ? `${(i * 5) % 7} open` : undefined }));

const engines: OptionGroup[] = [
  {
    name: "On this computer",
    note: "Free. Nothing leaves it.",
    icon: "M2.500 3.500h11v7h-11zM5.800 13h4.400",
    options: [["Small", "Fast, for short texts"], ["Medium", "Best for most"], ["Large", "Most exact, and slow"]].map(([name, sub]) => ({ value: name!, name: name!, sub })),
  },
  {
    name: "In the cloud",
    note: "Leaves this computer. May cost money.",
    icon: "M4.800 12.300a2.700 2.700 0 0 1-.300-5.400 3.600 3.600 0 0 1 7-.400 2.900 2.900 0 0 1-.200 5.800z",
    options: [{ value: "Nimbus", name: "Nimbus", sub: "Many languages" }, { value: "Cirrus", name: "Cirrus", not: "Not set up yet: needs a key" }],
  },
];

export default function Demo() {
  const [project, setProject] = useState("Billing");
  const [engine, setEngine] = useState("Medium");
  const [who, setWho] = useState("Grace Hopper");
  return (
    <Fields columns={2}>
      <Field label="Project">
        <Select label="Project" value={project} onChange={setProject} options={projects} width={580} filter="Find a project" />
      </Field>
      <Field label="Person" hint="Who has the most time comes first">
        <Select label="Person" value={who} onChange={setWho} options={people} width={400} align="end" name="person" />
      </Field>
      <Field label="Engine">
        <Select label="Engine" value={engine} onChange={setEngine} options={engines} />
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
