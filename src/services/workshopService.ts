import { workshops } from "@/data/workshops";
import type { ServiceResult, Workshop, WorkshopRegistrationPayload } from "@/types";
import { http, IS_MOCK, mockDelay, mockResult } from "./client";
import { storage, STORAGE_KEYS } from "@/utils/storage";

export const workshopService = {
  async list(): Promise<Workshop[]> {
    if (!IS_MOCK) return http<Workshop[]>("/workshops");
    await mockDelay(250);
    return workshops;
  },

  async register(payload: WorkshopRegistrationPayload): Promise<ServiceResult> {
    if (!IS_MOCK)
      return http<ServiceResult>(`/workshops/${payload.workshopId}/registrations`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    await mockDelay(700);
    const result = mockResult("WS");
    storage.push(STORAGE_KEYS.demoWorkshopRegistrations, { ...result, ...payload });
    return result;
  },
};
