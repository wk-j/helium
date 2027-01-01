import { Diff } from "@wk-j/helium";

export const about = { group: "evidence", title: "Diff", note: "Each text on its side, so that both can be read as they are." };

export default function Demo() {
  return (
    <Diff
      before="Before, passed"
      after="After, failed"
      lines={[
        { op: " ", text: "{" },
        { op: "-", text: '  "version": "1.4.2",' },
        { op: "+", text: '  "version": "1.5.0",' },
        { op: " ", text: '  "discounts": 2,' },
        { op: "-", text: '  "total": 128.40' },
        { op: "+", text: '  "total": 128.39' },
        { op: " ", text: "}" },
      ]}
    />
  );
}
