import { Meter, Slider } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "Slider", note: "For steps where more or less matters, and not the exact number. While it is held, onTry tells what would come of it. Only what it is let go at is chosen." };

const impacts = ["Very low", "Low", "Medium", "High", "Top"];
const hours = [2, 4, 8, 16, 32];

export default function Demo() {
  const [impact, setImpact] = useState(4);
  const [effort, setEffort] = useState(2);
  const [strength, setStrength] = useState(1.5);
  const [tried, setTried] = useState<number>();
  return (
    <>
      <Slider label="Impact" value={impact} onChange={setImpact} onTry={setTried} min={1} max={5} says={(n) => impacts[n - 1]!} mark={(n) => n} note={(n) => `+${n * 10}`} />
      <Slider label="Effort" value={effort} onChange={setEffort} min={1} max={5} says={(n) => `${hours[n - 1]} hours`} mark={(n) => `${hours[n - 1]}h`} />
      <Slider label="How hard to listen" value={strength} onChange={setStrength} max={5} step={0.1} says={(n) => n.toFixed(1)} ends={["Normal", "Very hard"]} hint="Too hard, and words appear that nobody said." />
      <Slider label="Volume" value={70} onChange={() => {}} max={100} step={5} disabled />
      <Meter label="Score" of={(tried ?? impact) * 10 + 30} marks={[{ at: impact * 10 + 30, label: "Score now", current: true }]} />
    </>
  );
}
