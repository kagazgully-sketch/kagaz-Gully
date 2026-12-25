import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, Scissors } from 'lucide-react';
import { getSiteSettings } from '@/lib/serverApi';

interface HeroSettings {
  heroBadge: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroPrimaryCtaText: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaText: string;
  heroSecondaryCtaHref: string;
  heroTrust1: string;
  heroTrust2: string;
}

const DEFAULT_HERO: HeroSettings = {
  heroBadge: 'Ages 2–5 • Screen-Free Printable Crafts',
  heroTitleLine1: 'Little hands.',
  heroTitleLine2: 'Big adventures.',
  heroSubtitle:
    '11 printable activity packs for ages 2–5 — cut, fold, and play together at home.',
  heroPrimaryCtaText: 'Explore the bundle',
  heroPrimaryCtaHref: '/bundles',
  heroSecondaryCtaText: 'Browse packs',
  heroSecondaryCtaHref: '/activity-packs',
  heroTrust1: 'Free weekly Kids News Desk',
  heroTrust2: 'Instant printable PDFs',
};

async function fetchHeroSettings(): Promise<HeroSettings> {
  const settings = await getSiteSettings();
  if (!settings) return DEFAULT_HERO;
  return { ...DEFAULT_HERO, ...(settings as Partial<HeroSettings>) };
}

export async function HeroSection() {
  const hero = await fetchHeroSettings();

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative mx-auto max-w-7xl overflow-hidden pt-1 pb-3 sm:pt-4 sm:pb-10 lg:pt-6 lg:pb-12"
    >
      {/* Mobile App Quick-Jump Pills */}
      <div className="mb-3 flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden">
        {[
          { label: 'Build Bundle', href: '/bundles', highlight: true },
          { label: 'All Packs', href: '/collections/all', highlight: false },
          { label: 'Kids News', href: '/kids-news-desk', highlight: false },
          { label: 'How it works', href: '/#how-it-works-heading', highlight: false },
          { label: 'FAQs', href: '/#faq-heading', highlight: false },
        ].map((chip) => (
          <Link
            key={chip.label}
            href={chip.href}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-transform active:scale-95 ${
              chip.highlight
                ? 'bg-plum text-white shadow-2xs'
                : 'border border-border-soft bg-surface text-plum shadow-2xs'
            }`}
          >
            {chip.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-12 items-center gap-x-2 gap-y-3 rounded-3xl border border-white/80 bg-gradient-to-br from-[#FFFBF8] via-[#FCECE8] to-[#F7DCD7] p-3.5 shadow-[0_10px_28px_rgba(82,10,56,0.09)] sm:gap-x-6 sm:p-5 lg:gap-6 lg:rounded-none lg:border-0 lg:bg-none lg:p-0 lg:shadow-none">
        {/* Left Copy */}
        <div className="animate-hero-fade-up col-span-7 flex flex-col items-start space-y-2 text-left sm:space-y-4 lg:col-span-6 lg:space-y-5">
          <div className="inline-flex items-center gap-1 rounded-full border border-border-soft bg-white/90 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-plum shadow-2xs sm:gap-2 sm:bg-surface sm:px-3.5 sm:py-1.5 sm:text-xs">
            <Scissors className="h-3 w-3 shrink-0 text-brand-red sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            <span className="truncate">{hero.heroBadge}</span>
          </div>

          <h1
            id="hero-heading"
            className="font-display text-[1.6rem] font-bold leading-[1.03] tracking-tight text-plum sm:text-5xl lg:text-[72px]"
          >
            {hero.heroTitleLine1}
            <br />
            {hero.heroTitleLine2}
          </h1>

          <p className="max-w-lg text-[12px] font-semibold leading-snug text-plum/85 sm:text-lg sm:leading-relaxed lg:text-[22px]">
            {hero.heroSubtitle}
          </p>

          {/* Desktop CTAs & Trust Row */}
          <div className="hidden flex-wrap items-center gap-3 pt-1 lg:flex">
            <Link
              href={hero.heroPrimaryCtaHref}
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-brand-red px-6 py-3.5 text-base font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-red-hover hover:shadow-md"
            >
              <span>{hero.heroPrimaryCtaText}</span>
              <ArrowRight className="h-4 w-4 shrink-0 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <Link
              href={hero.heroSecondaryCtaHref}
              className="inline-flex items-center justify-center rounded-xl border border-border-soft bg-surface px-5 py-3.5 text-sm font-bold text-plum transition-colors hover:bg-surface-muted"
            >
              <span>{hero.heroSecondaryCtaText}</span>
            </Link>
          </div>

          <div className="hidden flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm font-semibold text-ink-muted lg:flex">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-brand-red" aria-hidden="true" />
              {hero.heroTrust1}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-brand-red" aria-hidden="true" />
              {hero.heroTrust2}
            </span>
          </div>
        </div>

        {/* Right Illustration */}
        <div className="animate-hero-fade-up relative col-span-5 flex justify-end lg:col-span-6 lg:justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-auto h-[90%] w-[90%] rounded-full bg-white/75 blur-xl lg:h-[85%] lg:w-[85%] lg:bg-surface/80 lg:blur-2xl"
          />

          <div className="animate-hero-float relative w-full max-w-[165px] sm:max-w-[260px] lg:max-w-[560px]">
            <Image
              src="/hero-image/Paper-Cut%20Fruit%20Stall%20Scene.png"
              alt="Kagaz Gully paper-cut fruit stall and character activity scene"
              width={1080}
              height={760}
              priority
              fetchPriority="high"
              quality={85}
              sizes="(max-width: 768px) 42vw, (max-width: 1200px) 45vw, 560px"
              className="h-auto w-full object-contain drop-shadow-[0_12px_20px_rgba(82,10,56,0.14)] lg:drop-shadow-[0_18px_28px_rgba(82,10,56,0.12)]"
            />
          </div>
        </div>

        {/* Mobile/Tablet Full-Width Action Row + Trust Strip */}
        <div className="col-span-12 space-y-2.5 pt-0.5 lg:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={hero.heroPrimaryCtaHref}
              className="group inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-brand-red px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(225,29,29,0.28)] transition-transform active:scale-[0.97] sm:text-sm"
            >
              <span>{hero.heroPrimaryCtaText}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <Link
              href={hero.heroSecondaryCtaHref}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-plum/15 bg-white/95 px-4 py-2.5 text-xs font-bold text-plum shadow-2xs transition-transform hover:bg-surface-muted active:scale-[0.97] sm:px-5 sm:text-sm"
            >
              <span>{hero.heroSecondaryCtaText}</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10.5px] font-semibold text-ink-muted sm:text-xs">
            <span className="inline-flex items-center gap-1">
              <Check className="h-3 w-3 text-brand-red" aria-hidden="true" />
              {hero.heroTrust1}
            </span>
            <span className="inline-flex items-center gap-1">
              <Check className="h-3 w-3 text-brand-red" aria-hidden="true" />
              {hero.heroTrust2}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
