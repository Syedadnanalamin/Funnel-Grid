export type OrderStatus = "incomplete" | "pending" | "confirmed" | "shipped" | "cancelled";
export type DeliveryZone = "inside_dhaka" | "outside_dhaka";

export interface Order {
  id: string; // e.g. PF-10241
  pageId: string;
  pageSlug: string;
  productName: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryZone: DeliveryZone;
  quantity: number;
  unitPrice: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  trackingCode?: string;
  createdAt: string; // ISO
}

export interface CodOrderInput {
  pageSlug: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryZone: DeliveryZone;
  quantity: number;
}

export interface DailyOrderStat {
  day: string; // short label e.g. "Fri"
  date: string; // "12 Dec"
  orders: number;
  confirmed: number;
}
