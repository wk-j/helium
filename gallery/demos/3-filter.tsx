import { Button, SearchField } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "SearchField", note: "Narrows a list down as one types. With slash, the / key goes to it from anywhere. One that is there only while one searches has the focus at once, and goes away with Escape." };

const files = ["snapshot.json", "result.json", "run-ended.png", "mutations.md", "policies.csv"];

export default function Demo() {
  const [query, setQuery] = useState("");
  const [find, setFind] = useState<string>();
  return (
    <>
      <SearchField label="Filter files" value={query} onChange={setQuery} />
      <p>{files.filter((file) => file.includes(query)).join(", ") || "No file has that in its name."}</p>
      {find === undefined ? (
        <Button icon="search" onClick={() => setFind("")}>
          Find
        </Button>
      ) : (
        <SearchField label="Find" value={find} onChange={setFind} onClose={() => setFind(undefined)} />
      )}
    </>
  );
}
