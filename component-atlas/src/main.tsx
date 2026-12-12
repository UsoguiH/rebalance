import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Figtree, self-hosted (SIL Open Font License): the one typeface for all app text.
import "@fontsource/figtree/300.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "./fonts-licensed.css";
import "./index.css";
import "./lib/theme";
import "./lib/ripple";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
