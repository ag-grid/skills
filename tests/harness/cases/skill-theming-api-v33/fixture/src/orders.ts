export type OrderStatus = "Pending" | "Picking" | "Shipped" | "Delivered" | "Cancelled";

export interface Order {
  id: string;
  customer: string;
  region: string;
  status: OrderStatus;
  orderDate: string;
  quantity: number;
  unitPrice: number;
  notes: string;
}

const customers = [
  ["Northwind Traders", "North America"],
  ["Blue Harbor Foods", "North America"],
  ["Cascade Outfitters", "North America"],
  ["Helvetia Instruments", "Europe"],
  ["Lindqvist Möbler", "Europe"],
  ["Rossi & Figli", "Europe"],
  ["Kestrel Pharma", "Europe"],
  ["Sakura Components", "Asia Pacific"],
  ["Harbourside Retail", "Asia Pacific"],
  ["Mekong Textiles", "Asia Pacific"],
] as const;

const statuses: OrderStatus[] = ["Pending", "Picking", "Shipped", "Delivered", "Cancelled"];

const notes = [
  "",
  "Deliver to loading bay 3",
  "",
  "Customer requested split shipment",
  "",
  "Fragile – double box",
  "",
  "Hold until payment clears",
];

// Deterministic sample data, so screenshots are comparable between runs.
export const orders: Order[] = Array.from({ length: 48 }, (_, i) => {
  const [customer, region] = customers[(i * 7) % customers.length];
  const day = 1 + ((i * 5) % 28);
  return {
    id: `SO-${String(10240 + i)}`,
    customer,
    region,
    status: statuses[(i * 3) % statuses.length],
    orderDate: `2024-0${1 + (i % 6)}-${String(day).padStart(2, "0")}`,
    quantity: 5 + ((i * 13) % 120),
    unitPrice: Math.round((12 + ((i * 37) % 240)) * 100 + 99) / 100,
    notes: notes[i % notes.length],
  };
});
