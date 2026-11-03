import type { FaqGroup, Testimonial } from "@/types";

/* ------------------------------------------------------------------
   TESTIMONIALS — DEMO CONTENT.
   These are illustrative samples, labelled as such on the site.
   Replace them with real customer reviews (with permission).
------------------------------------------------------------------- */
export const testimonials: Testimonial[] = [
  {
    id: "t1",
    name: "Sample Customer",
    location: "Ahmedabad",
    product: "Personalised Name Tulip Pot",
    quote:
      "The name on the pot was stitched so neatly — my best friend keeps it on her desk and smiles every time she sees it.",
    rating: 5,
  },
  {
    id: "t2",
    name: "Sample Customer",
    location: "Mumbai",
    product: "Classic Red Rose Bouquet",
    quote:
      "I wanted flowers that would last longer than a week. This bouquet looks just as beautiful months later.",
    rating: 5,
  },
  {
    id: "t3",
    name: "Sample Customer",
    location: "Surat",
    product: "Teal Laddu Gopal Poshak",
    quote:
      "The poshak fit perfectly and the finishing is so soft. You can feel the care that went into it.",
    rating: 5,
  },
  {
    id: "t4",
    name: "Sample Customer",
    location: "Pune",
    product: "Peachy Jellyfish Bag Charm",
    quote: "Everyone asks where my bag charm is from. Packed beautifully with a little handwritten note too!",
    rating: 5,
  },
];

/* Images used in the Instagram gallery strip (home page). */
export const instagramGallery = [
  "/images/products/sunflower-pot-2.jpg",
  "/images/products/jellyfish-bag-charm-2.jpg",
  "/images/products/tulip-bouquet-2.jpg",
  "/images/products/purple-yellow-flower-pot-3.jpg",
  "/images/products/butterfly-bow-clip-2.jpg",
  "/images/products/penguin-car-hanging-1.jpg",
  "/images/products/baby-booties-1.jpg",
  "/images/products/mini-sweater-1.jpg",
];

/* ------------------------------------------------------------------
   FAQ — general answers. Items marked [Placeholder] need your decision.
------------------------------------------------------------------- */
export const faqGroups: FaqGroup[] = [
  {
    title: "Orders & Products",
    items: [
      {
        question: "Is every product really handmade?",
        answer:
          "Yes. Every flower, bouquet, idol, bag and accessory is crocheted by hand, stitch by stitch. Because of this, tiny variations make each piece one of a kind.",
      },
      {
        question: "What does “made to order” mean?",
        answer:
          "Some pieces are crocheted after you order them, so they can be made in your chosen colours. These take a little longer to dispatch — the expected time is shown on each product page.",
      },
      {
        question: "Can I change the colour of a product?",
        answer:
          "Most products can be made in other colours. Pick an available colour on the product page, or add a note at checkout. For something completely different, use the Custom Orders form.",
      },
      {
        question: "How do I care for crochet items?",
        answer:
          "Dust gently or use a soft brush. If needed, spot-clean with cold water and mild soap, then reshape and air-dry flat away from direct sunlight. Do not machine wash or wring.",
      },
    ],
  },
  {
    title: "Custom Orders",
    items: [
      {
        question: "Can you make something from a photo or idea?",
        answer:
          "Absolutely — that's our favourite kind of order. Share your idea and reference images through the Custom Orders page, and we'll get back to you to discuss design, timeline and price.",
      },
      {
        question: "How long does a custom order take?",
        answer:
          "It depends on size and detail. Small pieces may take about a week; larger bouquets or bags can take longer. We'll confirm a timeline before you pay. [Placeholder — confirm your typical lead times.]",
      },
      {
        question: "Do you take bulk or event orders?",
        answer:
          "Yes, we're happy to discuss return gifts, wedding favours and corporate gifting. Please reach out through the Contact page with quantities and dates.",
      },
    ],
  },
  {
    title: "Shipping & Payment",
    items: [
      {
        question: "Where do you ship?",
        answer: "We currently plan to ship across India. [Placeholder — confirm your shipping regions.]",
      },
      {
        question: "Is online payment available on this website?",
        answer:
          "Online checkout is being prepared. For now, the checkout on this website is a demo and no payment is collected. Please DM us on Instagram to place a real order.",
      },
      {
        question: "Can I return or exchange a product?",
        answer:
          "Because each piece is handmade (and many are personalised), returns are limited. Please read our Return Policy for details. [Placeholder — set your policy.]",
      },
    ],
  },
  {
    title: "Workshops",
    items: [
      {
        question: "Do I need any crochet experience?",
        answer: "Not at all. Our beginner workshops start from the very first stitch.",
      },
      {
        question: "Are materials included?",
        answer: "Yes, workshop materials such as hooks, yarn and patterns are included unless stated otherwise.",
      },
      {
        question: "How will I know the date and venue?",
        answer:
          "Upcoming workshop details are announced on our Instagram. Register your interest on the Workshops page and we'll contact you when details are confirmed.",
      },
    ],
  },
];
