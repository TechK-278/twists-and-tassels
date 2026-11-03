import type { ContactPayload, ServiceResult } from "@/types";
import { http, IS_MOCK, mockDelay, mockResult } from "./client";
import { storage, STORAGE_KEYS } from "@/utils/storage";

export const contactService = {
  async send(payload: ContactPayload): Promise<ServiceResult> {
    if (!IS_MOCK) return http<ServiceResult>("/contact", { method: "POST", body: JSON.stringify(payload) });
    await mockDelay(700);
    const result = mockResult("MSG");
    storage.push(STORAGE_KEYS.demoContactMessages, { ...result, ...payload });
    return result;
  },

  async subscribe(email: string): Promise<ServiceResult> {
    if (!IS_MOCK) return http<ServiceResult>("/newsletter", { method: "POST", body: JSON.stringify({ email }) });
    await mockDelay(500);
    const result = mockResult("NL");
    storage.push(STORAGE_KEYS.demoNewsletter, { ...result, email });
    return result;
  },
};
