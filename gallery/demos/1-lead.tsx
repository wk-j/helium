import { Lead, Said } from "@wk-j/helium";

export const about = { group: "words", title: "Lead", note: "A page begins with what it found, as a sentence. The numbers behind it stand below." };

export default function Demo() {
  return (
    <Lead title="8 of 12 issues still have something left" as="h2">
      24 checks: <Said tone="fail">7 failed</Said> <Said tone="blocked">6 blocked</Said> <Said tone="soft">11 pending</Said>
    </Lead>
  );
}
