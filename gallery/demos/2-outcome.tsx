import { Actions, Facts, Pill, Tag } from "@wk-j/helium";

export const about = { group: "words", title: "Pill, Tag and Facts", note: "A pill says an outcome in a word, with its icon and colour. A tag is a name that is only worth a mention." };

export default function Demo() {
  return (
    <>
      <Actions>
        <Pill tone="pass">Passed</Pill>
        <Pill tone="fail">Failed</Pill>
        <Pill tone="blocked">Blocked</Pill>
        <Pill tone="quiet">Too old</Pill>
        <Pill tone="running">Running</Pill>
        <Pill tone="soft">Pending</Pill>
        <Tag>staging</Tag>
      </Actions>
      <Facts>
        <code>checkout-totals</code>
        <span>blocker, stops the gate</span>
        <span>24 Dec 05:18</span>
      </Facts>
    </>
  );
}
