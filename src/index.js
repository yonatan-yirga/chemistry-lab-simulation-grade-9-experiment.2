import React from "react";
import ReactDOM from "react-dom/client";
import "./app/index.css";
import App from "./app/App";
import reportWebVitals from "./app/reportWebVitals";
import { TranslationProvider } from "./app/context/TranslationContext";
import { ExperimentProvider } from "./app/context/ExperimentContext";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <TranslationProvider>
      <ExperimentProvider>
        <App />
      </ExperimentProvider>
    </TranslationProvider>
  </React.StrictMode>
);

reportWebVitals();
