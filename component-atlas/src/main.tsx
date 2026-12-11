import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { configureTextBuilder } from "troika-three-text";

// 3D labels lay out text on the main thread: hosted pages may block the blob: worker it would use.
configureTextBuilder({ useWorker: false });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
