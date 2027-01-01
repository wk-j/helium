import { Block, Card, Command, Printed, Problem, Well } from "@wk-j/helium";

export const about = { group: "surfaces", title: "Well, Block and Command", note: "What was printed or sent is set into the surface it is on. A block joins what belongs together into one shape." };

export default function Demo() {
  return (
    <Card>
      <div className="demo-stack">
        <Block>
          <Problem tone="fail">The server answered 500 before the third retry.</Problem>
          <Printed title="Printed">{"POST /v1/orders\n  total: 128.40\n  expected 201, got 500"}</Printed>
        </Block>
        <Well tone="blocked" title="Evidence">
          Production still runs the version before the fix, so this can only be tried after the release.
        </Well>
        <Command title="Command" language="sh">shop release run checkout --build 60f871d6</Command>
      </div>
    </Card>
  );
}
