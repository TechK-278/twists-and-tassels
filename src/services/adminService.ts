import type { CartItem, Product, Workshop } from "@/types";
import type { site } from "@/data/site";
import { http, post } from "./client";

export type OrderStatus = "new" | "confirmed" | "in_progress" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "unpaid" | "verifying" | "paid" | "refunded";
export type SubmissionType = "custom-order" | "workshop" | "contact" | "newsletter";
export type SubmissionStatus = "new" | "in_progress" | "done" | "archived";

export interface AdminOrder {
  id: number;
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string | null;
  items: Pick<CartItem, "productId" | "slug" | "name" | "image" | "price" | "quantity" | "color" | "customization">[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: "cod" | "upi";
  paymentStatus: PaymentStatus;
  paymentReference: string | null;
  status: OrderStatus;
  adminNote: string | null;
  createdAt: string;
}

export interface Submission {
  id: number;
  reference: string;
  type: SubmissionType;
  data: Record<string, unknown>;
  status: SubmissionStatus;
  createdAt: string;
}

export interface StoreSettings {
  contact: typeof site.contact;
  shipping: typeof site.shipping;
  payment: typeof site.payment;
}

export interface AdminData {
  weakPassword: boolean;
  orders: AdminOrder[];
  submissions: Submission[];
  products: { active: boolean; product: Product }[];
  workshops: { active: boolean; workshop: Workshop }[];
  settings: StoreSettings;
}

export const adminService = {
  session: () => http<{ admin: boolean }>("/admin/session"),
  login: (password: string) => post<{ ok: true }>("/admin/login", { password }),
  logout: () => post<{ ok: true }>("/admin/logout", {}),
  data: () => http<AdminData>("/admin/data"),
  updateOrder: (id: number, patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; adminNote?: string }) =>
    post(`/admin/orders/${id}`, patch, "PATCH"),
  updateSubmission: (id: number, status: SubmissionStatus) => post(`/admin/submissions/${id}`, { status }, "PATCH"),
  saveProduct: (product: Product, active: boolean) => post(`/admin/products/${product.id}`, { product, active }, "PUT"),
  deleteProduct: (id: string) => http(`/admin/products/${id}`, { method: "DELETE" }),
  saveWorkshop: (workshop: Workshop, active: boolean) => post(`/admin/workshops/${workshop.id}`, { workshop, active }, "PUT"),
  deleteWorkshop: (id: string) => http(`/admin/workshops/${id}`, { method: "DELETE" }),
  saveSettings: (settings: StoreSettings) => post("/admin/settings", settings, "PUT"),
};
