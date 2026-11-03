import type { CustomOrderPayload, ServiceResult } from "@/types";
import { API_URL, IS_MOCK, mockDelay, mockResult } from "./client";
import { storage, STORAGE_KEYS } from "@/utils/storage";

/* Custom-order requests. In mock mode they are saved locally and the
   reference images are NOT uploaded — only their file names are kept. */
export const customOrderService = {
  async submit(payload: CustomOrderPayload, files: File[] = []): Promise<ServiceResult> {
    if (!IS_MOCK) {
      // Future: upload `files` to image storage first, then send their URLs.
      const body = new FormData();
      body.append("data", JSON.stringify(payload));
      files.forEach((f) => body.append("images", f));
      const res = await fetch(`${API_URL}/custom-orders`, { method: "POST", body });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      return res.json() as Promise<ServiceResult>;
    }
    await mockDelay(800);
    const result = mockResult("CUSTOM");
    storage.push(STORAGE_KEYS.demoCustomOrders, { ...result, ...payload });
    return result;
  },
};
