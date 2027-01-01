import { Card, FileView, Segments } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "evidence", title: "FileView", note: "What a run left behind, shown as what it is. A page that others made is shown without its scripts.", wide: true };

const receipt = new URL("../files/receipt.svg", import.meta.url).href;
const report = new URL("../files/report.html", import.meta.url).href;
const order = `{
  "id": 1042,
  "lines": [
    { "sku": "mug", "count": 2, "price": 49.50, "discounts": [0.10, 0.05] },
    { "sku": "แก้วกาแฟ", "count": 1, "price": 43.76, "discounts": [] }
  ],
  "total": 128.39
}
`;

const files = {
  image: <FileView name="receipt.svg" kind="image" src={receipt} facts="860 bytes" />,
  page: <FileView name="report.html" kind="page" src={report} facts="750 bytes" />,
  text: <FileView name="order.json" kind="text" text={order} facts="64 kB" cut="The first 218 bytes are shown." />,
  other: <FileView name="trace.zip" kind="other" facts="2.1 MB" />,
};

export default function Demo() {
  const [shown, setShown] = useState<keyof typeof files>("text");
  return (
    <>
      <Segments label="File" value={shown} onChange={setShown} choices={[{ value: "text", label: "Text" }, { value: "image", label: "Image" }, { value: "page", label: "Page" }, { value: "other", label: "Other" }]} />
      <Card>{files[shown]}</Card>
    </>
  );
}
