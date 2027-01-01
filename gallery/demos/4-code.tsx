import { Code, Command, type Language, Printed, Segments } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "evidence", title: "Code", note: "With a language each kind of word has its colour. Command takes the language too, and FileView knows it by the end of the name. Nothing is loaded for it." };

const samples: { language: Language; title: string; code: string }[] = [
  {
    language: "tsx",
    title: "order.tsx",
    code: `import { Row } from "@wk-j/helium";

/** What is left to pay, after the discounts. */
export function Order({ id, lines }: OrderProps) {
  const total = lines.reduce((sum, { price, count }) => sum + price * count, 0);
  const isPaid = total < 0.01; // less than a satang
  return (
    <Row to={\`/orders/\${id}\`} name="Order" tone={isPaid ? "pass" : undefined}>
      {total.toFixed(2)} baht
    </Row>
  );
}`,
  },
  {
    language: "json",
    title: "order.json",
    code: `{
  "id": 1042,
  "lines": [{ "sku": "แก้วกาแฟ", "count": 2, "price": 49.50 }],
  "paid": true,
  "note": null
}`,
  },
  {
    language: "sh",
    title: "release.sh",
    code: `# Only a build that passed can be released.
if shop check --build "$BUILD" | grep -q passed; then
  shop release run checkout --build "$BUILD"
fi`,
  },
  {
    language: "css",
    title: "order.css",
    code: `.order[data-paid] > strong {
  color: var(--color-status-pass-text); /* an outcome */
  font-size: 14px;
}`,
  },
  {
    language: "html",
    title: "index.html",
    code: `<!doctype html>
<div id="root"></div>
<script type="module" src="/main.tsx"></script>`,
  },
  {
    language: "yaml",
    title: "check.yaml",
    code: `# Runs before each release.
checks:
  - name: The total is right
    path: $.total
    equals: 128.39
    required: true`,
  },
];

export default function Demo() {
  const [language, setLanguage] = useState<Language>("tsx");
  const { title, code } = samples.find((sample) => sample.language === language)!;
  return (
    <>
      <Segments label="Language" value={language} onChange={setLanguage} choices={samples.map((sample) => ({ value: sample.language, label: sample.language }))} />
      <Command title={title} language={language}>
        {code}
      </Command>
      <Printed title="Code in what was printed">
        {"POST /v1/orders  201\n"}
        <Code language="json">{'{ "id": 1042, "total": 128.39 }'}</Code>
      </Printed>
    </>
  );
}
