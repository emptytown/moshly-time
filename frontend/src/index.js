import React from "react";
import ReactDOM from "react-dom/client";
import "@/index.css";
import App from "@/App";
import { lang, locale } from "@/lib/lang";
import { createMoshlyGate } from "@/lib/moshlyGate";

document.documentElement.lang = locale;

// A Moshly account is needed to use Time (moshly.io issues ?token=).
const gate = createMoshlyGate({ app: "time", hubUrl: process.env.REACT_APP_MOSHLY_HUB_URL, lang });

gate.ensure().then((result) => {
  if (result.status === "error") gate.showBlocked(result.message);
  if (result.status !== "ok") return;
  const root = ReactDOM.createRoot(document.getElementById("root"));
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});
