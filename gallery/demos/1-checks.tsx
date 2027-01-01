import { Block, Checks, Printed } from "@wk-j/helium";

export const about = { group: "evidence", title: "Checks", note: "What failed is told in full: what was expected, and what came. What passed is a count that opens." };

export default function Demo() {
  return (
    <Block>
      <Checks
        checks={[
          { name: "status", passed: false, expected: "201", got: "500" },
          { name: "$.total", detail: "toFloat", passed: false, expected: "128.40", got: "128.39" },
          { name: "$.currency", passed: true, got: "THB" },
          { name: "$.lines", detail: "count", passed: true, got: "3" },
          { name: "header Content-Type", passed: true, got: "application/json" },
        ]}
      />
      <Printed title="Received">{'{ "error": "rounding", "total": 128.39 }'}</Printed>
    </Block>
  );
}
