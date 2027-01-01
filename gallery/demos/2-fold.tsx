import { Block, Checks, Face, Fold, Folds, List, Printed, Row } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "lists", title: "Folds and Fold", note: "A row that opens in place. On a page it becomes one shape with what was in it. In a list it holds the rows that belong to it." };

export default function Demo() {
  const [chosen, setChosen] = useState("GET /orders");
  return (
    <>
      <Folds label="Requests">
        <Fold face={<Face name="orders" tone="fail" />} name="Is the total rounded once?" sub="POST /v1/orders · 9:12" side="500" tone="fail" open>
          <Block>
            <Checks checks={[{ name: "status", passed: false, expected: "201", got: "500" }, { name: "header Content-Type", passed: true, got: "application/json" }]} />
            <Printed title="Received">{'{ "error": "rounding" }'}</Printed>
          </Block>
        </Fold>
        <Fold face={<Face name="refunds" />} name="A second refund is refused" sub="POST /v1/refunds · 9:10" side="409" tone="pass">
          <Printed title="Received">{'{ "error": "already refunded" }'}</Printed>
        </Fold>
      </Folds>
      <List label="Endpoints">
        {[["orders", "GET /orders", "POST /orders"], ["refunds", "POST /refunds", "GET /refunds/{id}"]].map(([name, ...endpoints]) => (
          <Fold key={name} name={name} side={endpoints.length} open={name === "orders"}>
            <ul>
              {endpoints.map((endpoint) => (
                <Row key={endpoint} onClick={() => setChosen(endpoint)} current={endpoint === chosen} name={endpoint} />
              ))}
            </ul>
          </Fold>
        ))}
      </List>
    </>
  );
}
