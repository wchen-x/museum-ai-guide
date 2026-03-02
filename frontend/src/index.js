import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import './index.css';

//import 'antd/dist/antd.css'

if (process.env.NODE_ENV === "development") {
  const IGNORE_RE = /ResizeObserver loop/i;

  window.addEventListener("error", (e) => {
    if (typeof e?.message === "string" && IGNORE_RE.test(e.message)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  });

  window.addEventListener("unhandledrejection", (e) => {
    const msg =
      typeof e?.reason === "string"
        ? e.reason
        : (e.reason && e.reason.message) || "";

    if (IGNORE_RE.test(msg)) {
      e.preventDefault();
    }
  });

  const originalConsoleError = console.error;
  console.error = (...args) => {
    const first = args[0];
    const msg =
      typeof first === "string" ? first : (first && first.message) || "";
    if (IGNORE_RE.test(msg)) return;
    originalConsoleError(...args);
  };
}

ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById("root")
);