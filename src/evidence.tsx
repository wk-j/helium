import type { ReactNode } from "react";
import type { Attributes } from "./attributes.ts";
import { Icon } from "./icon.tsx";
import type { Tone } from "./tone.ts";

export interface Check {
  /** What was looked at, as short as it can be said. */
  name: ReactNode;
  /** More of that, such as a filter. */
  detail?: ReactNode;
  passed: boolean;
  /** What it had to be. Only said of one that failed. */
  expected?: ReactNode;
  /** What it was. */
  got?: ReactNode;
  /** In full, how it was written. */
  title?: string;
}

const CheckRow = ({ check: { name, detail, passed, expected, got, title }, marked }: { check: Check; marked?: boolean }) => (
  <li className="he-check" data-tone={passed ? "pass" : "fail"} title={title}>
    {marked && <Icon name={passed ? "pass" : "fail"} />}
    <code>
      {name}
      {detail && <span> {detail}</span>}
    </code>
    {(got !== undefined || (!passed && expected !== undefined)) && (
      <code className="he-check-found">
        {!passed && expected !== undefined && (
          <span>
            expected <b>{expected}</b>
          </span>
        )}
        {got !== undefined && (
          <span>
            {!passed && "got "}
            <b>{got}</b>
          </span>
        )}
      </code>
    )}
  </li>
);

interface ChecksProps extends Attributes {
  checks: readonly Check[];
  /** Shows those that passed, too, from the start. */
  open?: boolean;
  /** What is counted: "check passed" and "checks passed". */
  passedLabel?: (count: number, others: boolean) => string;
}

/** What was checked: what failed in full, and the rest as a count that opens. It belongs in a Block. */
export function Checks({ checks, open, passedLabel = (n, others) => `${n} ${others ? "other " : ""}${n === 1 ? "check" : "checks"} passed`, ...rest }: ChecksProps) {
  const failed = checks.filter((c) => !c.passed);
  const passed = checks.filter((c) => c.passed);
  return (
    <div {...rest} className="he-checks">
      {failed.length > 0 && (
        <ul>
          {failed.map((check, i) => (
            <CheckRow key={i} check={check} marked />
          ))}
        </ul>
      )}
      {passed.length === 1 && (
        <ul>
          <CheckRow check={passed[0]!} marked />
        </ul>
      )}
      {passed.length > 1 && (
        <details open={open}>
          <summary>
            <Icon name="pass" />
            {passedLabel(passed.length, failed.length > 0)}
            <Icon name="chevron" />
          </summary>
          <ul>
            {passed.map((check, i) => (
              <CheckRow key={i} check={check} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/** What was printed. Put what matters in <Said>. */
export const Printed = ({ title, children, ...rest }: { title?: string; children: ReactNode } & Attributes) => (
  <div {...rest} className="he-well">
    {title && <h3>{title}</h3>}
    <pre>{children}</pre>
  </div>
);

export interface DiffLine {
  op: " " | "-" | "+";
  text: ReactNode;
}

/** What differs between two texts, each on its side. */
export function Diff({ lines, before, after, ...rest }: { lines: readonly DiffLine[]; before?: string; after?: string } & Attributes) {
  const side = (op: "-" | "+", title?: string) => (
    <div className="he-diff">
      {title && <h3>{title}</h3>}
      {lines
        .filter((line) => line.op === " " || line.op === op)
        .map((line, i) => (
          <div key={i} data-tone={line.op === " " ? undefined : op === "-" ? "fail" : "pass"}>
            <span>{line.op === "-" ? "−" : line.op}</span>
            <span>{line.text}</span>
          </div>
        ))}
    </div>
  );
  return (
    <div {...rest} className="he-pair">
      {side("-", before)}
      {side("+", after)}
    </div>
  );
}

export interface Column<Row> {
  key: string;
  label: ReactNode;
  /** Numbers stand at the right, so that they can be compared. */
  number?: boolean;
  /** Takes the room that the others leave. */
  wide?: boolean;
  cell: (row: Row) => ReactNode;
  /** The colour of the cell, when it has an outcome. */
  tone?: (row: Row) => Tone | undefined;
}

/** Rows to compare, such as metrics. The first column names the row. */
export function Table<Row>({ label, columns, rows, keyOf, ...rest }: { label: string; columns: readonly Column<Row>[]; rows: readonly Row[]; keyOf: (row: Row) => string } & Attributes) {
  return (
    <div {...rest} className="he-table">
      <table aria-label={label}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" data-number={c.number || undefined} data-wide={c.wide || undefined}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={keyOf(row)}>
              {columns.map((c, i) => {
                const common = { "data-number": c.number || undefined, "data-tone": c.tone?.(row), children: c.cell(row) };
                return i === 0 ? <th key={c.key} scope="row" {...common} /> : <td key={c.key} {...common} />;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
