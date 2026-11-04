import { upload } from "@vercel/blob/client";
import type { CustomOrderPayload, ServiceResult } from "@/types";
import { post } from "./client";

/** Uploads an image to Vercel Blob through /api/upload and returns its public URL. */
export async function uploadImage(file: File, folder: "custom" | "products" | "workshops") {
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-60);
  const blob = await upload(`${folder}/${safeName}`, file, { access: "public", handleUploadUrl: "/api/upload" });
  return blob.url;
}

export const customOrderService = {
  async submit(payload: Omit<CustomOrderPayload, "referenceImages">, files: File[] = []): Promise<ServiceResult> {
    const referenceImages = await Promise.all(files.map((f) => uploadImage(f, "custom")));
    return post<ServiceResult>("/submissions/custom-order", { ...payload, referenceImages });
  },
};
