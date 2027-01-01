import { Block, Checks, Printed, Said, Step, Steps } from "@wk-j/helium";

export const about = { group: "lines", title: "Steps", note: "What happened to one thing. The line has the colour of what it was until the next step, so one sees how long it was broken." };

export default function Demo() {
  return (
    <Steps>
      <Step tone="soft" title="Added" note="05:15 by ai-agent" />
      <Step tone="fail" title="Failed" note="05:17, 62 ms">
        <Block>
          <Checks checks={[{ name: "exit code", passed: false, expected: "0", got: "1" }]} />
          <Printed>
            uncommitted files: <Said tone="fail">31</Said>
          </Printed>
        </Block>
      </Step>
      <Step tone="pass" title="Passed" note="05:43, 76 ms" />
    </Steps>
  );
}
