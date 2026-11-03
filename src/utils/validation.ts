import { z } from "zod";

/* Shared Zod schemas for every form on the site. */

const name = z.string().trim().min(2, "Please enter your name").max(80, "Name is too long");
const email = z.string().trim().min(1, "Please enter your email").email("Please enter a valid email address");
/** Indian mobile number — accepts optional +91 / 0 prefix and spaces or dashes. */
const phone = z
  .string()
  .trim()
  .min(1, "Please enter your phone number")
  .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|0091|0)/, ""))
  .refine((v) => /^[6-9]\d{9}$/.test(v), "Please enter a valid 10-digit Indian mobile number");

export const checkoutSchema = z.object({
  fullName: name,
  email,
  phone,
  address: z.string().trim().min(8, "Please enter your full address (house no., street, area)").max(250),
  city: z.string().trim().min(2, "Please enter your city"),
  state: z.string().min(1, "Please select your state"),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Please enter a valid 6-digit pincode"),
  notes: z.string().max(300, "Please keep notes under 300 characters").optional(),
  paymentMethod: z.enum(["upi", "card", "cod"], { message: "Please choose a payment method" }),
});
export type CheckoutForm = z.input<typeof checkoutSchema>;

export const customOrderSchema = z.object({
  name,
  email,
  phone,
  productType: z.string().min(1, "Please choose a product type"),
  preferredColor: z.string().trim().min(2, "Tell us your preferred colour(s)").max(80),
  occasion: z.string().min(1, "Please choose an occasion"),
  budget: z.string().min(1, "Please choose a budget range"),
  deliveryDate: z
    .string()
    .min(1, "Please choose a date")
    .refine((v) => {
      const d = new Date(v);
      const min = new Date();
      min.setHours(0, 0, 0, 0);
      min.setDate(min.getDate() + 7);
      return !Number.isNaN(d.getTime()) && d >= min;
    }, "Please allow at least 7 days for handmade pieces"),
  details: z
    .string()
    .trim()
    .min(20, "Please describe your idea in a little more detail (at least 20 characters)")
    .max(1500, "Please keep this under 1500 characters"),
});
export type CustomOrderForm = z.input<typeof customOrderSchema>;

export const workshopRegistrationSchema = z.object({
  workshopId: z.string().min(1, "Please choose a workshop"),
  name,
  email,
  phone,
  experience: z.string().min(1, "Please select your experience level"),
  seats: z.coerce.number().int().min(1, "At least 1 seat").max(4, "Maximum 4 seats per registration"),
  message: z.string().max(500).optional(),
});
export type WorkshopRegistrationForm = z.input<typeof workshopRegistrationSchema>;

export const contactSchema = z.object({
  name,
  email,
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|0091|0)/, ""))
    .refine((v) => v === "" || /^[6-9]\d{9}$/.test(v), "Please enter a valid 10-digit Indian mobile number")
    .optional(),
  subject: z.string().min(1, "Please choose a subject"),
  message: z.string().trim().min(10, "Please write a message of at least 10 characters").max(2000),
});
export type ContactForm = z.input<typeof contactSchema>;

/** Minimum date string (yyyy-mm-dd) for date inputs, `days` from today. */
export const minDateFromToday = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};
