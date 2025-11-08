import React from "react";
import ReactDOMClient from "react-dom/client";
import App from "./App";
import "./index.css";
import "./globals.css";

if (typeof document !== "undefined" && !document.documentElement.classList.contains("dark")) {
  document.documentElement.classList.add("dark");
}

if (import.meta.env.DEV && typeof window !== "undefined") {
  void import("@axe-core/react").then(async ({ default: axe }) => {
    const ReactDOMModule = await import("react-dom");
    const ReactDOM = ReactDOMModule.default ?? ReactDOMModule;
    axe(React, ReactDOM, 1000);
  });
}

ReactDOMClient.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
