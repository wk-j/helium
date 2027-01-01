import { ColumnChart, Swatch } from "@wk-j/helium";

export const about = { group: "time", title: "ColumnChart", note: "How many there were each time. A column can be made of parts, and what a part is stands in words beside the chart." };

const weeks = [
  ["9 Nov", 4, 0],
  ["16 Nov", 7, 1],
  ["23 Nov", 5, 0],
  ["30 Nov", 0, 0],
  ["7 Dec", 6, 3],
  ["14 Dec", 9, 1],
  ["21 Dec", 2, 0],
  ["28 Dec", 5, 2],
] as const;

export default function Demo() {
  return (
    <>
      <ColumnChart
        label="Finished by week"
        columns={weeks.map(([week, onTime, late]) => ({
          key: week,
          label: week,
          of: [
            { value: onTime, label: "on time", hue: 1 },
            { value: late, label: "late", tone: "fail" },
          ],
        }))}
      />
      <p>
        <Swatch hue={1} /> on time &nbsp; <Swatch tone="fail" /> after the due date
      </p>
    </>
  );
}
