import { Track, useNow } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "time", title: "Track", note: "How long something has been waited for, and how long it may take. The browser moves it, so the page is not drawn again." };

export default function Demo() {
  const [began, setBegan] = useState(Date.now);
  const now = useNow();
  if (now - began > 30_000) setBegan(now);
  return (
    <>
      <Track key={began} since={began} limit={30_000} usual={8_000} usualLabel="usually 8 s" limitLabel="gives up at 30 s" />
      <Track since={0} until={21_000} limit={30_000} usual={19_000} usualLabel="usually 19 s" />
    </>
  );
}
