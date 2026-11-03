import { Seo } from "@/components/shared/Primitives";
import { Hero } from "@/components/home/Hero";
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
