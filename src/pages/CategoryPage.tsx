import { Link, useParams } from "react-router-dom";
import { getCategory } from "@/data/categories";
import { PageHeader, Seo } from "@/components/shared/Primitives";
import { ProductListing } from "@/components/product/ProductListing";
import NotFoundPage from "./NotFoundPage";

export default function CategoryPage() {
  const { slug = "" } = useParams();
  const category = getCategory(slug);
  if (!category) return <NotFoundPage />;

  return (
    <>
      <Seo title={`${category.displayName} — Handmade Crochet`} description={category.description} />
      <PageHeader
        eyebrow={category.tagline}
        title={category.displayName}
        description={category.description}
        crumbs={[{ label: "Shop", to: "/shop" }]}
        image={category.image}
      />
      <ProductListing key={category.slug} fixedCategory={category.slug} />
      {category.slug === "gifts" || category.slug === "rakhis" ? (
        <div className="container-page pb-16 text-center text-sm text-muted">
          Looking for something personalised?{" "}
          <Link to="/custom-orders" className="text-cocoa underline-offset-4 hover:underline">
            Request a custom creation
          </Link>
        </div>
      ) : null}
    </>
  );
}
