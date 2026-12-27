import { StrictMode } from "react";
import { ThemeProvider } from "next-themes";
import { createRoot } from "react-dom/client";

import { App } from "@/app";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider
      attribute="class"
      disableTransitionOnChange
      // React warns about scripts it can't run. This one isn't needed here.
      scriptProps={{ type: "application/json" }}
    >
      <App />
    </ThemeProvider>
  </StrictMode>,
);
