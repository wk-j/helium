import { Helium } from "@wk-j/helium";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../src/fonts.css";
import "../src/styles.css";
import "./gallery.css";
import { App } from "./app.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Helium>
      <App />
    </Helium>
  </StrictMode>,
);
