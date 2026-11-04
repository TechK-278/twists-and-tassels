import type { ServiceResult, Workshop, WorkshopRegistrationPayload } from "@/types";
import { catalog } from "./catalog";
import { post } from "./client";

export const workshopService = {
  async list(): Promise<Workshop[]> {
    return catalog.workshops;
  },

  register: (payload: WorkshopRegistrationPayload) => post<ServiceResult>("/submissions/workshop", payload),
};
