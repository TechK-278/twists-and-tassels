import type { ContactPayload, ServiceResult } from "@/types";
import { post } from "./client";

export const contactService = {
  send: (payload: ContactPayload) => post<ServiceResult>("/submissions/contact", payload),
  subscribe: (email: string) => post<ServiceResult>("/submissions/newsletter", { email }),
};
