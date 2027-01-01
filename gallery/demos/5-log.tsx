import { Actions, Button, Log, type LogLine } from "@wk-j/helium";
import { useEffect, useState } from "react";

export const about = { group: "evidence", title: "Log", note: "What something prints while it runs. It stays at its end until one scrolls up to read. Then it says how much came since, and leads back." };

const words = ["GET /v1/orders 200 in 12 ms", "POST /v1/orders 201 in 38 ms", "FAIL total: expected 128.40, got 128.39", "GET /v1/receipt/1042 200 in 9 ms", "waiting for the mail worker"];
const line = (key: number): LogLine => {
  const text = words[key % words.length]!;
  return { key, text, at: new Date(key * 1700).toISOString().slice(11, 19), tone: text.startsWith("FAIL") ? "fail" : undefined };
};

export default function Demo() {
  const [lines, setLines] = useState(() => Array.from({ length: 30 }, (_, i) => line(i)));
  const [live, setLive] = useState(true);
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => setLines((all) => [...all.slice(-199), line(Number(all.at(-1)!.key) + 1)]), 900);
    return () => clearInterval(timer);
  }, [live]);
  return (
    <>
      <Log title="Output" lines={lines} live={live} earlier={lines[0]!.key !== 0 && `${lines[0]!.key} earlier lines are not shown.`} />
      <Actions>
        <Button onClick={() => setLive(!live)}>{live ? "Stop" : "Go on"}</Button>
      </Actions>
    </>
  );
}
