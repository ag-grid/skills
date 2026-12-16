import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { OrdersGrid } from "./OrdersGrid";
import "./app.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <header className="app-header">
      <h1>Orders</h1>
      <p>Acme Logistics · Fulfilment</p>
    </header>
    <main className="app-main">
      <OrdersGrid />
    </main>
  </StrictMode>,
);
