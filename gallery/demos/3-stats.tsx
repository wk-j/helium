import { About, Stat, Stats } from "@wk-j/helium";

export const about = { group: "words", title: "Stats and About", note: "Figures have equal widths, so a running number does not shake." };

export default function Demo() {
  return (
    <>
      <Stats>
        <Stat value="1,284" label="requests" note="96 more than last week" />
        <Stat value="12" label="broke" note="3 still open" tone="fail" />
        <Stat value="84 ms" label="median" note="was 81 ms" />
      </Stats>
      <About
        facts={[
          ["Package", <code key="p">left-pad</code>],
          ["Installed", "1.1.3, and 1.3.0 has the fix"],
          ["Seen", "in both scans, first on 19 Dec"],
        ]}
      />
    </>
  );
}
