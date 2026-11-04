import { z } from "zod";
import {
  checkoutSchema,
  contactSchema,
  customOrderSchema,
  newsletterSchema,
  workshopRegistrationSchema,
} from "../../src/utils/validation.js";

const categories = ["flowers", "bouquets", "plants", "idols", "handbags", "rakhis", "accessories", "gifts"] as const;
const text = (max: number) => z.string().trim().max(max);
const lines = (max = 30) => z.array(text(200).min(1)).max(max);
// Images are either bundled site photos or Vercel Blob uploads.
const imageUrl = z.string().trim().refine((v) => v.startsWith("/images/") || /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(v), "Image must be a site image or an uploaded image");

export const productSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{2,40}$/, "ID: lowercase letters, numbers and dashes"),
  slug: z.string().regex(/^[a-z0-9-]{2,80}$/, "URL name: lowercase letters, numbers and dashes"),
  name: text(120).min(2),
  shortDescription: text(240).min(2),
  description: text(4000).min(2),
  price: z.number().int().min(1).max(1_000_000),
  compareAtPrice: z.number().int().min(1).max(1_000_000).optional(),
  category: z.enum(categories),
  images: z.array(imageUrl).max(12),
  colors: z.array(z.object({ name: text(40).min(1), hex: z.string().regex(/^#[0-9a-f]{6}$/i, "Colour must be a hex code like #EBB7B5") })).max(20),
  customizable: z.boolean(),
  customizationOptions: lines(12).optional(),
  details: lines(),
  featured: z.boolean(),
  bestSeller: z.boolean(),
  isNew: z.boolean(),
  availability: z.enum(["in_stock", "made_to_order", "out_of_stock"]),
  createdAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  tags: lines(),
});
export const productWriteSchema = z.object({ active: z.boolean(), product: productSchema });

export const workshopSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{2,60}$/),
  slug: z.string().regex(/^[a-z0-9-]{2,80}$/),
  title: text(140).min(2),
  summary: text(600).min(2),
  level: z.enum(["Beginner", "Intermediate", "All levels"]),
  date: text(60).min(1),
  time: text(60).min(1),
  duration: text(60).min(1),
  location: text(120).min(1),
  fee: z.number().int().min(0).max(100_000).nullable(),
  seatsTotal: z.number().int().min(0).max(10_000).nullable(),
  seatsLeft: z.number().int().min(0).max(10_000).nullable(),
  status: z.enum(["upcoming", "past"]),
  isPlaceholder: z.boolean(),
  poster: imageUrl,
  gallery: z.array(imageUrl).max(8).optional(),
  learn: lines(),
  materials: lines(),
});
export const workshopWriteSchema = z.object({ active: z.boolean(), workshop: workshopSchema });

export const settingsSchema = z.object({
  contact: z.object({
    email: z.union([z.literal(""), z.string().trim().email()]),
    whatsapp: z.string().trim().regex(/^(\d{10,15})?$/, "WhatsApp: digits only with country code, e.g. 919876543210"),
    phone: text(30),
    location: text(120),
    responseTime: text(120),
  }),
  payment: z.object({
    upiId: z.union([z.literal(""), z.string().trim().regex(/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$/, "UPI ID looks wrong, e.g. yourname@okaxis")]),
    payeeName: text(60).min(2, "Enter the name shown to customers when they pay"),
  }),
  shipping: z.object({
    flatRate: z.number().int().min(0).max(10_000),
    freeShippingThreshold: z.number().int().min(0).max(1_000_000),
    estimatedDispatch: text(160),
    estimatedDelivery: text(160),
    madeToOrderNote: text(160),
  }),
});
export type StoreSettings = z.infer<typeof settingsSchema>;

export const orderSchema = checkoutSchema.extend({
  items: z
    .array(
      z.object({
        productId: z.string().max(40),
        quantity: z.number().int().min(1).max(10),
        color: text(40).optional(),
        customization: text(200).optional(),
      }),
    )
    .min(1, "Your bag is empty")
    .max(30),
});

export const submissionSchemas = {
  "custom-order": customOrderSchema.extend({ referenceImages: z.array(imageUrl).max(3).default([]) }),
  workshop: workshopRegistrationSchema,
  contact: contactSchema,
  newsletter: newsletterSchema,
} as const;
export type SubmissionType = keyof typeof submissionSchemas;

export const orderPatchSchema = z
  .object({
    status: z.enum(["new", "confirmed", "in_progress", "shipped", "delivered", "cancelled"]).optional(),
    paymentStatus: z.enum(["unpaid", "verifying", "paid", "refunded"]).optional(),
    adminNote: text(1000).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, "Nothing to update");

// UPI transaction reference (UTR) entered by the customer after paying; phone proves it's their order.
export const upiPaymentSchema = z.object({
  utr: z.string().trim().regex(/^[A-Za-z0-9]{10,22}$/, "Enter the 12-digit UPI transaction ID (UTR) from your payment app"),
  phone: z.string().trim().transform((v) => v.replace(/\D/g, "").slice(-10)),
});

export const submissionPatchSchema = z.object({ status: z.enum(["new", "in_progress", "done", "archived"]) });
