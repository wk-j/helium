import { afterEach } from "bun:test";
import { GlobalRegistrator } from "@happy-dom/global-registrator";

GlobalRegistrator.register({ url: "http://localhost/" });
// React looks for the page when it is loaded, so this comes after there is one.
const { cleanup } = await import("@testing-library/react");
afterEach(cleanup);
