import { PageHeader, Seo } from "@/components/shared/Primitives";
import { ProductListing } from "@/components/product/ProductListing";

export default function ShopPage() {
  return (
    <>
      <Seo
        title="Shop Handmade Crochet"
        description="Shop handmade crochet flowers, bouquets, plants, idols, handbags, rakhis, accessories and personalised gifts."
      />
      <PageHeader
        eyebrow="The collection"
        title="Shop All"
        description="Forever flowers, cosy keepsakes and thoughtful gifts — each one crocheted by hand."
        image="/images/products/tulip-bouquet-4.jpg"
      />
      <ProductListing />
    </>
  );
}
