import { Facts, hueOf, Meter, Swatch } from "@wk-j/helium";

export const about = { group: "words", title: "Meter and Swatch", note: "How much there is of what there is room for, and what it is made of. Past the room there is, a line across shows how far that went. A swatch stands before the name of what has a hue." };

export default function Demo() {
  return (
    <>
      <div className="demo-stack">
        <Facts>
          <span>Ada, 26 of 40 h</span>
        </Facts>
        <Meter label="Hours of Ada" of={26} max={40} unit=" h" />
        <Facts>
          <span>Grace, 46 of 40 h</span>
        </Facts>
        <Meter label="Hours of Grace" of={46} max={40} unit=" h" tone="fail" />
      </div>
      <Meter
        label="What the score is made of"
        of={[
          { value: 40, label: "Impact", hue: 1 },
          { value: 18, label: "Urgency", hue: 4 },
          { value: 12, label: "Due", hue: 3 },
          { value: 8, label: "Effort", hue: 5, open: true },
        ]}
        marks={[
          { at: 64, label: "The receipt by mail, 64" },
          { at: 70, label: "This one, 70", current: true },
          { at: 88, label: "Refunds in parts, 88" },
        ]}
      />
      <Facts>
        {["Shop", "Mail", "Stock"].map((name, i) => (
          <span key={name}>
            <Swatch hue={hueOf(i + 1)} /> {name}
          </span>
        ))}
      </Facts>
    </>
  );
}
