import { Pager } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "actions", title: "Pager", note: "Goes through things one by one. At an end the arrow stays, dimmed, so that nothing moves and the keyboard does not lose its place." };

export default function Demo() {
  const [at, setAt] = useState(1);
  const go = (to: number) => (to >= 1 && to <= 5 ? () => setAt(to) : undefined);
  return (
    <>
      <Pager label="Failures" previous={{ label: "Previous failure", onClick: go(at - 1) }} next={{ label: "Next failure", onClick: go(at + 1) }}>
        {at} of 5
      </Pager>
      <Pager label="Weeks" previous={{ label: "The week before", to: "#/actions" }}>
        11 to 17 January
      </Pager>
    </>
  );
}
