/* Domain types shared by data, services, stores and UI.
   When a backend is added, API responses should map onto these shapes. */

export type CategorySlug =
  | "flowers"
  | "bouquets"
  | "plants"
  | "idols"
  | "handbags"
  | "rakhis"
  | "accessories"
  | "gifts";

export interface Category {
  slug: CategorySlug;
  name: string;
  /** Short label used on home-page tiles, e.g. "Customized Gifts". */
  displayName: string;
  tagline: string;
  description: string;
  image: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export type Availability = "in_stock" | "made_to_order" | "out_of_stock";

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  /** Price in INR (whole rupees). */
  price: number;
  /** Optional original price — shows a "Sale" label when higher than price. */
  compareAtPrice?: number;
  category: CategorySlug;
  /** Paths relative to /public, e.g. "/images/products/x-1.jpg". First image is the cover. */
  images: string[];
  colors: ProductColor[];
  customizable: boolean;
  customizationOptions?: string[];
  details: string[];
  featured: boolean;
  bestSeller: boolean;
  isNew: boolean;
  availability: Availability;
  /** ISO date — used for "New arrivals" sorting. */
  createdAt: string;
  tags: string[];
}

export interface CartItem {
  /** Unique line id: product + chosen options. */
  lineId: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  color?: string;
  customization?: string;
}

export type SortOption = "featured" | "newest" | "price-asc" | "price-desc" | "name";

export interface ProductQuery {
  search?: string;
  categories?: CategorySlug[];
  minPrice?: number;
  maxPrice?: number;
  bestSeller?: boolean;
  isNew?: boolean;
  sort?: SortOption;
}

export interface Workshop {
  id: string;
  slug: string;
  title: string;
  summary: string;
  level: "Beginner" | "Intermediate" | "All levels";
  /** Display string — placeholders are flagged with `isPlaceholder`. */
  date: string;
  time: string;
  duration: string;
  location: string;
  fee: number | null;
  seatsTotal: number | null;
  seatsLeft: number | null;
  status: "upcoming" | "past";
  isPlaceholder: boolean;
  poster: string;
  gallery?: string[];
  learn: string[];
  materials: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  product: string;
  quote: string;
  rating: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqGroup {
  title: string;
  items: FaqItem[];
}

/* ---- Form payloads sent to services ---- */

export interface CheckoutPayload {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
  paymentMethod: "upi" | "card" | "cod";
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

export interface CustomOrderPayload {
  name: string;
  email: string;
  phone: string;
  productType: string;
  preferredColor: string;
  occasion: string;
  budget: string;
  deliveryDate: string;
  details: string;
  /** File names only in demo mode — real upload happens once a backend exists. */
  referenceImages: string[];
}

export interface WorkshopRegistrationPayload {
  workshopId: string;
  name: string;
  email: string;
  phone: string;
  experience: string;
  seats: number;
  message?: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export interface ServiceResult {
  reference: string;
  createdAt: string;
}
