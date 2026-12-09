import React from "react";
import ReactDOM from "react-dom/client";
import "@/index.css";
import App from "@/App";
import { createMoshlyGate } from "@/lib/moshlyGate";

// A Moshly account is needed to use Time (moshly.io issues ?token=).
const gate = createMoshlyGate({ app: "time", hubUrl: process.env.REACT_APP_MOSHLY_HUB_URL });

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
