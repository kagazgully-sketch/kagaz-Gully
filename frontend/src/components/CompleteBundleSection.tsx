import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function CompleteBundleSection() {
  return (
    <section
      aria-labelledby="complete-bundle-heading"
      className="mx-auto max-w-7xl py-4 sm:py-12"
    >
      <div className="grid items-center gap-4 rounded-3xl border border-white/80 bg-gradient-to-br from-[#FFFBF8] via-[#FCF1ED] to-[#F7E3DE] p-4 shadow-[0_10px_28px_rgba(82,10,56,0.07)] sm:gap-8 sm:rounded-none sm:border-0 sm:bg-none sm:p-0 sm:shadow-none lg:grid-cols-12 lg:gap-12">
        {/* Left Image */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[16/11] w-full max-w-[580px] overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-[var(--shadow-nav)] sm:rounded-3xl">
            <Image
              src="/The%20complete%20play%20bundle.png"
              alt="The complete play bundle printable PDF activity sheets"
              fill
              quality={85}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 580px"
              className="object-cover"
            />
          </div>
        </div>

        {/* Right Copy + CTA */}
        <div className="space-y-2 sm:space-y-4 lg:col-span-6">
          <h2
            id="complete-bundle-heading"
            className="font-display text-[1.55rem] font-bold leading-[1.08] tracking-tight text-plum sm:text-5xl lg:text-[58px]"
          >
            The complete{' '}
            <br className="hidden lg:inline" />
            play bundle
          </h2>

          <p className="max-w-lg text-pretty text-[13px] font-medium leading-[1.45] text-plum/85 sm:text-xl sm:leading-relaxed">
            All 11 PDF activity packs for ages 2–5. Print a puppet show today
            and try a paper mosaic tomorrow.
          </p>

          <div className="pt-1">
            <Link
              href="/bundles"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-3 text-sm font-bold text-white shadow-[0_6px_18px_rgba(225,29,29,0.28)] transition-all duration-200 active:scale-[0.98] sm:w-auto sm:rounded-xl sm:px-6 sm:py-3 sm:text-base sm:shadow-sm sm:hover:-translate-y-0.5 sm:hover:bg-brand-red-hover sm:hover:shadow-md"
            >
              <span>Get the bundle</span>
              <ArrowRight className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <p className="text-center text-xs font-semibold text-ink-muted sm:text-left sm:text-sm">
            Download your PDFs after payment.
          </p>
        </div>
      </div>
    </section>
  );
}
