import SiteLayout from '../components/SiteLayout';
import Hero from '../components/home/Hero';
import Marquee from '../components/home/Marquee';
import FeaturedMarket from '../components/home/FeaturedMarket';
import HowItWorks from '../components/home/HowItWorks';
import TrustSection from '../components/home/TrustSection';

export default function HomePage() {
  return (
    <SiteLayout overHero>
      <Hero />
      <Marquee />
      <FeaturedMarket />
      <HowItWorks />
      <TrustSection />
    </SiteLayout>
  );
}