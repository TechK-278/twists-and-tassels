/* ------------------------------------------------------------------
   BUSINESS INFORMATION — edit this file to update contact details,
   social links, shipping rules and announcement messages site-wide.

   Empty strings are treated as "not provided yet": the UI hides the
   link and points customers to Instagram instead. Nothing here is
   invented — fill in real details when ready.
------------------------------------------------------------------- */

export const site = {
  brandName: "Twists & Tassels",
  brandIdentity: "Crochet By Hetvi",
  makerName: "Hetvi",
  tagline: "Twists of yarn and Tassels of love.",
  description:
    "Handmade crochet flowers, bouquets, idols, handbags, rakhis and personalised gifts — made stitch by stitch with love.",

  instagram: {
    handle: "@twists_and_tassels.04",
    url: "https://www.instagram.com/twists_and_tassels.04/",
  },

  contact: {
    /** e.g. "hello@yourdomain.com" — leave empty until you have one. */
    email: "" as string,
    /** WhatsApp number in international format without "+" or spaces, e.g. "919876543210". */
    whatsapp: "" as string,
    /** Displayed phone number, e.g. "+91 98765 43210". */
    phone: "" as string,
    /** City shown in the footer. Taken from the workshop poster — please confirm. */
    location: "Surat, Gujarat, India" as string,
    responseTime: "We usually reply within 24–48 hours.",
  },

  /* UPI payments. Set your UPI ID in Admin → Store settings; when empty, customers see "UPI after confirmation". */
  payment: {
    upiId: "" as string,
    payeeName: "Twists & Tassels" as string,
  },

  /* PLACEHOLDER shipping rules — replace with your real policy. */
  shipping: {
    flatRate: 80,
    freeShippingThreshold: 1499,
    estimatedDispatch: "Ready-made pieces ship in 2–4 business days",
    estimatedDelivery: "5–8 business days across India",
    madeToOrderNote: "Made-to-order pieces need 7–14 days to crochet before dispatch",
  },
};

export type Site = typeof site;

export const whatsappLink = (message?: string) =>
  site.contact.whatsapp
    ? `https://wa.me/${site.contact.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ""}`
    : "";
