import type { CartItem, CheckoutPayload } from "@/types";
import { post } from "./client";

export interface PlacedOrder {
  reference: string;
  items: (Pick<CartItem, "productId" | "slug" | "name" | "image" | "price" | "quantity" | "color" | "customization">)[];
  subtotal: number;
  shipping: number;
  total: number;
  /** Present when the customer chose UPI and the store has a UPI ID set. */
  upi?: { upiId: string; payeeName: string };
}

type OrderInput = Omit<CheckoutPayload, "items" | "subtotal" | "shipping" | "total"> & { items: CartItem[] };

/* The server re-prices every line from the database; the browser only sends product ids and quantities. */
export const orderService = {
  placeOrder: ({ items, ...customer }: OrderInput) =>
    post<PlacedOrder>("/orders", {
      ...customer,
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, color: i.color, customization: i.customization })),
    }),
  submitUpiPayment: (reference: string, utr: string, phone: string) => post<{ ok: true }>(`/orders/${reference}/payment`, { utr, phone }),
};
