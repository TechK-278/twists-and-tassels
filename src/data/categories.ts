import type { Category, CategorySlug } from "@/types";

/* Category images live in /public/images/categories — replace the files
   (keeping the same names) to change the artwork. */

export const categories: Category[] = [
  {
    slug: "flowers",
    name: "Flowers",
    displayName: "Crochet Flowers",
    tagline: "Blooms that never wilt",
    description:
      "Single stems and little blossoms crocheted petal by petal — roses, tulips, daisies and more that stay fresh forever.",
    image: "/images/categories/flowers.jpg",
  },
  {
    slug: "bouquets",
    name: "Bouquets",
    displayName: "Bouquets",
    tagline: "Wrapped with love",
    description:
      "Hand-arranged crochet bouquets for birthdays, anniversaries, graduations and every 'just because'.",
    image: "/images/categories/bouquets.jpg",
  },
  {
    slug: "plants",
    name: "Plants",
    displayName: "Plants & Pots",
    tagline: "Greenery without the watering",
    description:
      "Potted orchids, sunflowers and tulips in soft crochet planters — sweet desk and shelf companions.",
    image: "/images/categories/plants.jpg",
  },
  {
    slug: "idols",
    name: "Idols",
    displayName: "Crochet Idols",
    tagline: "Devotion, handmade",
    description:
      "Crochet deities, Laddu Gopal poshaks and spiritual keepsakes made with patience and reverence.",
    image: "/images/categories/idols.jpg",
  },
  {
    slug: "handbags",
    name: "Handbags",
    displayName: "Handbags",
    tagline: "Carry something handmade",
    description:
      "Crochet slings, purses and statement bags — each one worked by hand and finished with care.",
    image: "/images/categories/handbags.jpg",
  },
  {
    slug: "rakhis",
    name: "Rakhis",
    displayName: "Rakhis",
    tagline: "For the bond that matters",
    description: "Handmade rakhis for Raksha Bandhan, with custom colours and names on request.",
    image: "/images/categories/rakhis.jpg",
  },
  {
    slug: "accessories",
    name: "Accessories",
    displayName: "Accessories",
    tagline: "Little joys to carry",
    description:
      "Keychains, bag charms, phone charms, hair clips and car hangings — small pieces with big personality.",
    image: "/images/categories/accessories.jpg",
  },
  {
    slug: "gifts",
    name: "Gifts",
    displayName: "Customized Gifts",
    tagline: "Made just for them",
    description:
      "Personalised pieces, amigurumi friends and thoughtful keepsakes for the people you love.",
    image: "/images/categories/gifts.jpg",
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);

export const categoryName = (slug: CategorySlug) => getCategory(slug)?.name ?? slug;
