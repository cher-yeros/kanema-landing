import {
  AboutSection,
  ContactSection,
  HeroSection,
  LandingProvidersClient,
  SiteFooter,
  SiteHeader,
  TestimonialsSectionClient,
  WhyUsSection,
} from "@/components/landing";
import { EventsHomepageSpotlight } from "@/components/events/EventsHomepageSpotlight";
import { JobsHomepageSpotlight } from "@/components/jobs/JobsHomepageSpotlight";
import { MarketplaceHomepageSpotlight } from "@/components/marketplace/MarketplaceHomepageSpotlight";
import { Preloader } from "@/components/landing/Preloader";
import { ScrollTop } from "@/components/landing/ScrollTop";
import { loadLandingPublicData } from "@/lib/load-landing-data";
import { fetchMarketplaceListings } from "@/lib/marketplace-public";
import {
  fetchProductionJobs,
  fetchPublishedEvents,
} from "@/lib/public-graphql";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { testimonials } = await loadLandingPublicData();
  let jobs: Awaited<ReturnType<typeof fetchProductionJobs>> = [];
  let marketplaceListings: Awaited<
    ReturnType<typeof fetchMarketplaceListings>
  > = [];
  let events: Awaited<ReturnType<typeof fetchPublishedEvents>> = [];
  try {
    jobs = await fetchProductionJobs();
  } catch {
    jobs = [];
  }
  try {
    const [products, digital] = await Promise.all([
      fetchMarketplaceListings({
        limit: 48,
        sort: "popular",
        listing_type: "PRODUCT",
      }),
      fetchMarketplaceListings({
        limit: 48,
        sort: "popular",
        listing_type: "DIGITAL",
      }),
    ]);
    // Homepage section filters to paid homepage boosts (jobs pattern).
    marketplaceListings = [...products, ...digital];
  } catch {
    marketplaceListings = [];
  }
  try {
    events = await fetchPublishedEvents();
  } catch {
    events = [];
  }

  return (
    <>
      <LandingProvidersClient />
      <Preloader />
      <SiteHeader />
      <main className="main">
        <HeroSection />
        <AboutSection />
        <WhyUsSection />
        <EventsHomepageSpotlight events={events} />
        <MarketplaceHomepageSpotlight listings={marketplaceListings} />
        <JobsHomepageSpotlight jobs={jobs} />
        <TestimonialsSectionClient initialRows={testimonials} />
        <ContactSection />
      </main>
      <SiteFooter />
      <ScrollTop />
    </>
  );
}
