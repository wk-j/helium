import { Segments } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "actions", title: "Segments", note: "A few choices of which one applies. They are radio buttons, so Tab goes to the group and the arrow keys through it." };

export default function Demo() {
  const [shown, setShown] = useState("all");
  const [mode, setMode] = useState("auto");
  return (
    <>
      <Segments
        label="Show"
        value={shown}
        onChange={setShown}
        choices={[
          { value: "all", label: "All", count: 15 },
          { value: "left", label: "Left", count: 3 },
          { value: "passed", label: "Passed", count: 12 },
          { value: "waived", label: "Waived", count: 0 },
        ]}
      />
      <Segments label="Light or dark" value={mode} onChange={setMode} choices={["auto", "light", "dark"].map((value) => ({ value, label: value }))} />
    </>
  );
}
