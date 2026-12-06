// client/src/components/SiteLayout.jsx
import SiteNav from './SiteNav';
import SiteFooter from './SiteFooter';
import GrowthLine from './GrowthLine';

export default function SiteLayout({ overHero = false, children }) {
  return (
    <div className="min-h-screen bg-[#F7F9F2] font-body text-[#141B12]">
      <GrowthLine />
      <SiteNav overHero={overHero} />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}