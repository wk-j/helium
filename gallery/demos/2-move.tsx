import { Fold, Folds, List, moved, Row } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "lists", title: "Rows in an order of one's own", note: "With onMove, the rows of Folds and List have a grip. They are dragged by it, or moved with the arrow keys while it has the focus. Home and End move to the ends." };

const first = [
  { key: "totals", name: "Totals with several discounts", sub: "High impact, due tomorrow", side: "84" },
  { key: "refunds", name: "A second refund is refused", sub: "Urgent", side: "71" },
  { key: "receipt", name: "The receipt has every line", sub: "Due Friday", side: "58" },
  { key: "stock", name: "Stock is kept for ten minutes", sub: "Nothing presses", side: "32" },
];

export default function Demo() {
  const [tasks, setTasks] = useState(first);
  const [columns, setColumns] = useState(["Name", "State", "Took", "Started"]);
  return (
    <>
      <Folds label="Tasks" onMove={(from, to) => setTasks(moved(tasks, from, to))}>
        {tasks.map(({ key, name, sub, side }) => (
          <Fold key={key} name={name} sub={sub} side={side}>
            <p>What is open in a row moves along with it.</p>
          </Fold>
        ))}
      </Folds>
      <List label="Columns" onMove={(from, to) => setColumns(moved(columns, from, to))}>
        {columns.map((column) => (
          <Row key={column} name={column} />
        ))}
      </List>
    </>
  );
}
