/* ------------------------------------------------------------------
   POLICY PAGES — EDITABLE PLACEHOLDER CONTENT.
   These are starting templates, NOT legal advice. Text inside
   [square brackets] needs a business decision. Review before launch.
------------------------------------------------------------------- */

export interface PolicySection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface Policy {
  slug: "shipping-policy" | "return-policy" | "privacy-policy" | "terms";
  title: string;
  description: string;
  lastUpdated: string;
  sections: PolicySection[];
}

export const policies: Record<Policy["slug"], Policy> = {
  "shipping-policy": {
    slug: "shipping-policy",
    title: "Shipping Policy",
    description: "How and when your handmade order is prepared, packed and delivered.",
    lastUpdated: "[Add date]",
    sections: [
      {
        heading: "Processing time",
        paragraphs: [
          "Every piece is handmade. Ready-made items are usually dispatched within [2–4] business days. Made-to-order and customised items need around [7–14] days to crochet before dispatch.",
          "During festive seasons such as Raksha Bandhan, Diwali and Valentine's Day, processing may take longer. We'll always let you know.",
        ],
      },
      {
        heading: "Shipping charges",
        bullets: [
          "Flat shipping fee of [₹80] per order within India.",
          "Free shipping on orders above [₹1,499].",
          "[Add any express delivery options here.]",
        ],
      },
      {
        heading: "Delivery time",
        paragraphs: [
          "Once dispatched, orders typically arrive in [5–8] business days depending on your location. Tracking details will be shared once your parcel ships.",
        ],
      },
      {
        heading: "Shipping regions",
        paragraphs: ["We currently ship within [India]. [Add international shipping details if offered.]"],
      },
      {
        heading: "Packaging",
        paragraphs: [
          "Your order is packed carefully to protect its shape. Bouquets and plants are packed in sturdy boxes. [Describe gift wrapping or note options.]",
        ],
      },
    ],
  },
  "return-policy": {
    slug: "return-policy",
    title: "Return & Refund Policy",
    description: "Our approach to returns, exchanges and damaged items for handmade products.",
    lastUpdated: "[Add date]",
    sections: [
      {
        heading: "Handmade & personalised items",
        paragraphs: [
          "Because every product is handmade, slight variations in colour, size and stitch are natural and not defects. Personalised and custom-made items cannot be returned or exchanged unless they arrive damaged. [Confirm this policy.]",
        ],
      },
      {
        heading: "Damaged or incorrect items",
        bullets: [
          "Contact us within [48 hours] of delivery with an unboxing video and photos.",
          "If your item arrived damaged or incorrect, we will offer a [repair / replacement / refund]. [Choose your resolution.]",
        ],
      },
      {
        heading: "Cancellations",
        paragraphs: [
          "Ready-made orders may be cancelled before dispatch. Custom orders can be cancelled only before work begins. [Confirm your cancellation window and any advance-payment rules.]",
        ],
      },
      {
        heading: "Refund method",
        paragraphs: ["Approved refunds will be processed to the original payment method within [7–10] business days."],
      },
    ],
  },
  "privacy-policy": {
    slug: "privacy-policy",
    title: "Privacy Policy",
    description: "How Twists & Tassels handles the information you share with us.",
    lastUpdated: "[Add date]",
    sections: [
      {
        heading: "Current demo website",
        paragraphs: [
          "This version of the website does not send your information to any server. Your cart, wishlist and any forms you submit are stored only in your own browser's local storage on your device. You can clear them at any time by clearing your browser data.",
        ],
      },
      {
        heading: "Information we will collect",
        paragraphs: ["When online ordering is enabled, we will collect only what is needed to fulfil your order:"],
        bullets: [
          "Name, email address and phone number",
          "Shipping address",
          "Order and customisation details",
          "Payment status (card or UPI details are handled by the payment provider, not stored by us)",
        ],
      },
      {
        heading: "How we use it",
        bullets: [
          "To make, ship and support your order",
          "To reply to your messages and custom-order requests",
          "To send newsletters only if you subscribe — you can unsubscribe anytime",
        ],
      },
      {
        heading: "Sharing",
        paragraphs: [
          "We never sell your data. Information is shared only with delivery and payment partners as needed to complete your order. [List partners once chosen.]",
        ],
      },
      {
        heading: "Contact",
        paragraphs: ["For privacy questions, message us on Instagram or via the Contact page. [Add a privacy contact email.]"],
      },
    ],
  },
  terms: {
    slug: "terms",
    title: "Terms & Conditions",
    description: "The terms that apply when you use this website and shop with Twists & Tassels.",
    lastUpdated: "[Add date]",
    sections: [
      {
        heading: "About this website",
        paragraphs: [
          "This website is operated by Twists & Tassels (Crochet By Hetvi). The current version is a preview: checkout, registrations and forms are demonstrations and do not create real orders or payments.",
        ],
      },
      {
        heading: "Products & pricing",
        bullets: [
          "All products are handmade; photos are representative and small variations are natural.",
          "Prices are listed in Indian Rupees (INR). [Confirm whether prices include taxes.]",
          "We reserve the right to update prices and availability at any time.",
        ],
      },
      {
        heading: "Custom orders",
        paragraphs: [
          "Custom designs are confirmed with you before work begins. [Add advance-payment requirements and revision limits.]",
        ],
      },
      {
        heading: "Intellectual property",
        paragraphs: [
          "All photographs, designs and content on this website belong to Twists & Tassels and may not be used without permission.",
        ],
      },
      {
        heading: "Governing law",
        paragraphs: ["These terms are governed by the laws of India. [Add jurisdiction city.]"],
      },
    ],
  },
};
