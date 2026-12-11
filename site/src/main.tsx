import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@trollbot38/dewui/dew.css";
import "./site.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
