import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function FindActivityBanner() {
  return (
    <section
      aria-labelledby="find-activity-heading"
      className="mx-auto max-w-7xl pt-1 pb-5 sm:pt-3 sm:pb-8"
    >
      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-plum/10 bg-[#F3E2EE] px-4 py-3.5 text-center shadow-xs sm:flex-row sm:px-10 sm:py-5 sm:text-left">
        <h2
          id="find-activity-heading"
          className="font-display text-xl font-bold tracking-tight text-plum sm:text-3xl"
        >
          Find your first activity
        </h2>

        <Link
          href="/activity-packs"
          className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white shadow-xs transition-all duration-200 active:scale-[0.98] sm:w-auto sm:rounded-xl sm:text-base sm:hover:-translate-y-0.5 sm:hover:bg-brand-red-hover"
        >
          <span>Explore activity packs</span>
          <ArrowRight className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
