import type { CheckoutPayload, ServiceResult } from "@/types";
import { http, IS_MOCK, mockDelay, mockResult } from "./client";
import { storage, STORAGE_KEYS } from "@/utils/storage";

/* DEMO ONLY: no payment is processed and no real order is created.
   A future backend should create the order, hand off to a payment
   gateway (e.g. Razorpay) and confirm payment via webhook. */
export const orderService = {
  async placeDemoOrder(payload: CheckoutPayload): Promise<ServiceResult> {
    if (!IS_MOCK) return http<ServiceResult>("/orders", { method: "POST", body: JSON.stringify(payload) });
    await mockDelay(900);
    const result = mockResult("DEMO");
    storage.push(STORAGE_KEYS.demoOrders, { ...result, ...payload });
    return result;
  },
};
