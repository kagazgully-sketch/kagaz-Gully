import { AboutSection } from '@/components/AboutSection';
import { CompleteBundleSection } from '@/components/CompleteBundleSection';
import { DynamicSections } from '@/components/DynamicSections';
import { FaqSection } from '@/components/FaqSection';
import { FindActivityBanner } from '@/components/FindActivityBanner';
import { HeroSection } from '@/components/HeroSection';
import { HowItWorksSection } from '@/components/HowItWorksSection';
import { PlayFamiliarSection } from '@/components/PlayFamiliarSection';
import { SeeThePacksInPlaySection } from '@/components/SeeThePacksInPlaySection';
import { ShopPacksSection } from '@/components/ShopPacksSection';
import {
  getPublicFaqs,
  getPublicPacks,
  getPublicSections,
  getPublicVideos,
  getSiteSettings,
} from '@/lib/serverApi';

export default async function HomePage() {
  // Pre-warm all homepage API calls in parallel so sections render in a single burst
  await Promise.all([
    getSiteSettings(),
    getPublicPacks(),
    getPublicSections(),
    getPublicVideos(),
    getPublicFaqs(),
  ]);

  return (
    <>
      <HeroSection />
      <ShopPacksSection />
      <DynamicSections placement="top" />
      <AboutSection />
      <PlayFamiliarSection />
      <FindActivityBanner />
      <DynamicSections placement="bottom" />
      <CompleteBundleSection />
      <HowItWorksSection />
      <SeeThePacksInPlaySection />
      <FaqSection />
    </>
  );
}
