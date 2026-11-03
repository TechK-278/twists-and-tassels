import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Ornament, Seo } from "@/components/shared/Primitives";
import { ProductImage } from "@/components/shared/ProductImage";

export default function NotFoundPage({
  title = "This page has unravelled",
  message = "We couldn't find the page you were looking for. It may have moved, or the link might be incorrect.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <>
      <Seo title="Page not found" description={message} />
      <section className="container-page grid grid-cols-1 items-center gap-12 py-16 sm:py-24 md:grid-cols-2">
        <div className="order-2 md:order-1">
          <p className="font-accent text-7xl text-cocoa/40 italic sm:text-8xl">404</p>
          <h1 className="mt-4 text-3xl sm:text-4xl">{title}</h1>
          <p className="mt-4 max-w-md text-muted">{message}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/">Back to home</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/shop">Browse the shop</Link>
            </Button>
          </div>
          <Ornament className="mt-12 justify-start" />
        </div>
        <ProductImage
          src="/images/products/frog-buddy-1.jpg"
          alt="A crochet frog looking a little lost"
          className="order-1 mx-auto aspect-[4/5] w-full max-w-sm animate-[float_6s_ease-in-out_infinite] rounded-t-full rounded-b-3xl md:order-2"
        />
      </section>
    </>
  );
}
