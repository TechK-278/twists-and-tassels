import type { Workshop } from "../types/index.js";

/* ------------------------------------------------------------------
   WORKSHOPS (mock data)
   Entries with `isPlaceholder: true` show a "Details to be confirmed"
   badge. Replace dates, fees and seats with real values when announced.
------------------------------------------------------------------- */

export const workshops: Workshop[] = [
  {
    id: "ws-flowers-101",
    slug: "crochet-flowers-for-beginners",
    title: "Crochet Flowers for Beginners",
    summary:
      "Learn the basic stitches and crochet your first rose and tulip to take home — no experience needed.",
    level: "Beginner",
    date: "Date to be announced",
    time: "Time to be announced",
    duration: "Approx. 3 hours",
    location: "Venue to be announced",
    fee: null,
    seatsTotal: null,
    seatsLeft: null,
    status: "upcoming",
    isPlaceholder: true,
    poster: "/images/products/red-rose-stems-2.jpg",
    learn: [
      "Holding the hook and yarn comfortably",
      "Chain, single and double crochet stitches",
      "Reading a simple flower pattern",
      "Shaping petals and assembling a rose",
      "Finishing, stem wrapping and care tips",
    ],
    materials: ["Crochet hook", "Yarn in your chosen colours", "Stitch markers & needle", "Printed pattern"],
  },
  {
    id: "ws-amigurumi",
    slug: "mini-amigurumi-workshop",
    title: "Mini Amigurumi: Make a Tiny Friend",
    summary:
      "Work in the round and stuff your own little crochet character — a cute keychain-sized buddy.",
    level: "All levels",
    date: "Date to be announced",
    time: "Time to be announced",
    duration: "Approx. 3–4 hours",
    location: "Venue to be announced",
    fee: null,
    seatsTotal: null,
    seatsLeft: null,
    status: "upcoming",
    isPlaceholder: true,
    poster: "/images/products/sunflower-chick-1.jpg",
    learn: [
      "Magic ring and working in the round",
      "Increasing and decreasing evenly",
      "Stuffing and closing neatly",
      "Attaching eyes and small details",
    ],
    materials: ["Hook & yarn", "Safety eyes", "Stuffing", "Keyring", "Pattern sheet"],
  },
  {
    id: "ws-handbag-sept-2026",
    slug: "create-your-own-handbag",
    title: "Crochet Workshop: Create Your Own Handbag",
    summary:
      "Our handbag workshop where participants learned the basics and crocheted a stylish bag to take home.",
    level: "Beginner",
    date: "13/09/2026",
    time: "As announced on Instagram",
    duration: "Workshop session",
    location: "Surat",
    fee: null,
    seatsTotal: null,
    seatsLeft: null,
    status: "past",
    isPlaceholder: false,
    poster: "/images/banners/workshop-handbag-poster-2.jpg",
    gallery: ["/images/banners/workshop-handbag-poster-1.jpg"],
    learn: [
      "The art of crochet — the basics",
      "Creating your own stylish handbag",
      "Step-by-step guidance throughout",
      "Taking your handmade bag home",
    ],
    materials: ["All materials provided"],
  },
];

export const workshopHighlights = [
  { title: "Beginner friendly", text: "No prior experience needed — we start from the very first stitch." },
  { title: "Materials included", text: "Hooks, yarn and patterns are provided, so just bring yourself." },
  { title: "Small groups", text: "Small batches mean everyone gets personal, patient guidance." },
  { title: "Take it home", text: "Leave with your own handmade creation and the skills to make more." },
];
