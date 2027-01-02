import { animals, Caption, Cast, type CreatureSet, Face, monsters, plants, robots, type Tone } from "@wk-j/helium";

export const about = { group: "creatures", title: "Sets of creatures", note: "An app has one set, which it gives to Helium: <Helium creatures={robots}>. Without one they are animals. A Cast can take another for a part of a page." };

const sets: [string, CreatureSet][] = [["animals", animals], ["monsters", monsters], ["plants", plants], ["robots", robots]];
const services: [string, Tone][] = [["orders", "fail"], ["payments", "pass"], ["refunds", "running"], ["customers", "pass"], ["stock", "blocked"], ["mail", "quiet"], ["search", "pass"], ["reports", "pass"]];
const names = services.map(([name]) => name);

export default function Demo() {
  return sets.map(([label, set]) => (
    <Cast key={label} names={names} set={set}>
      <Caption title={label} />
      <div className="demo-faces">
        {services.map(([name, tone]) => (
          <figure key={name}>
            <Face name={name} tone={tone} size={44} />
            <figcaption>{name}</figcaption>
          </figure>
        ))}
      </div>
    </Cast>
  ));
}
