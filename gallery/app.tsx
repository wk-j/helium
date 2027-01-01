import { useEffect, useState } from "react";
import { ExampleApp } from "./examples/app.tsx";
import { Gallery } from "./gallery.tsx";

/** The address after #, such as /lists or /example/run?check=currency. */
function useAddress() {
  const [address, setAddress] = useState(() => location.hash.slice(1) || "/");
  useEffect(() => {
    const onChange = () => setAddress(location.hash.slice(1) || "/");
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
  }, []);
  return address;
}

export function App() {
  const address = useAddress();
  const path = address.split("?")[0]!;
  useEffect(() => {
    scrollTo(0, 0); // gives a promise in new browsers, which an effect must not return
  }, [path]);
  return path.startsWith("/example") ? <ExampleApp address={address} /> : <Gallery page={path.slice(1) || "start"} />;
}
