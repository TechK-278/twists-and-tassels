import { Seo } from "@/components/shared/Primitives";
import { Hero } from "@/components/home/Hero";
import { MarqueeBand } from "@/components/home/Decor";
import {
  BestSellers,
  BrandStory,
  CustomOrderBanner,
  FeaturedCategories,
  InstagramGallery,
  Newsletter,
  Testimonials,
  WhyChooseUs,
  WorkshopPromo,
} from "@/components/home/HomeSections";
import { site } from "@/data/site";

export default function HomePage() {
  return (
    <>
      <Seo title={`${site.brandName} — Handmade Crochet Gifts by Hetvi`} description={site.description} />
      <Hero />
      <MarqueeBand className="-mt-12 bg-ivory pt-16 sm:-mt-16 sm:pt-24" />
      <FeaturedCategories />
      <BestSellers />
      <BrandStory />
      <WhyChooseUs />
      <CustomOrderBanner />
      <WorkshopPromo />
      <Testimonials />
      <InstagramGallery />
      <Newsletter />
    </>
  );
}
