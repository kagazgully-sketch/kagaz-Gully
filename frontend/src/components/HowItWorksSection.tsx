import Image from 'next/image';

const STEPS = [
  {
    number: '01',
    title: 'Choose your pack',
    description: 'Pick one activity pack or build your own bundle.',
    image: '/Colorful%20Paper%20Craft%20Cards.png',
    alt: 'Colorful paper craft activity pack cards',
  },
  {
    number: '02',
    title: 'Download your PDFs',
    description: 'Instant download link after payment + sent to your Gmail.',
    image: '/Layered%20Download%20Window%20Icon.png',
    alt: 'Layered paper download window with checkmark',
  },
  {
    number: '03',
    title: 'Print and play',
    description: 'Print only the pages you want and craft together at home.',
    image: '/Tear%20and%20Paste%20Mango%20Mosaic.png',
    alt: 'Child doing tear and paste mango mosaic paper craft',
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="mx-auto max-w-7xl py-6 sm:py-12"
    >
      <div className="mb-5 sm:mb-8">
        <span className="inline-block rounded-full bg-[#FBE0DF] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#9C2B27] sm:text-xs">
          3 Simple Steps
        </span>
        <h2
          id="how-it-works-heading"
          className="mt-1.5 font-display text-[1.65rem] font-bold leading-[1.06] tracking-tight text-plum sm:text-5xl lg:text-[56px]"
        >
          How it works
        </h2>
      </div>

      {/* Mobile: Connected Step-by-Step Timeline Cards */}
      <div className="relative space-y-3 md:hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-8 bottom-8 left-[3.25rem] w-px border-l-2 border-dashed border-brand-red/25"
        />

        {STEPS.map((step) => (
          <div
            key={step.number}
            className="relative flex items-center gap-3.5 rounded-3xl border border-white/80 bg-gradient-to-br from-[#FFFBF8] via-[#FCF1ED] to-[#F7E3DE] p-3 shadow-[0_8px_22px_rgba(82,10,56,0.06)]"
          >
            <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-white/80 p-1 shadow-2xs">
              <Image
                src={step.image}
                alt={step.alt}
                fill
                quality={85}
                sizes="96px"
                className="object-contain p-1 drop-shadow-[0_6px_10px_rgba(82,10,56,0.12)]"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <span className="inline-block rounded-full bg-brand-red/10 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-brand-red">
                STEP {step.number}
              </span>
              <h3 className="font-display text-base font-bold leading-snug text-plum">
                {step.title}
              </h3>
              <p className="text-pretty text-xs font-medium leading-relaxed text-ink-muted">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop/Tablet: 3-Column Elevated Step Cards */}
      <div className="hidden gap-6 md:grid md:grid-cols-3 lg:gap-8">
        {STEPS.map((step, idx) => (
          <div
            key={step.number}
            className="group relative flex flex-col rounded-3xl border border-white/80 bg-gradient-to-b from-[#FFFBF8] to-[#F9ECE8] p-5 shadow-[var(--shadow-nav)] transition-transform duration-200 hover:-translate-y-1"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-full bg-brand-red px-3 py-1 text-[11px] font-extrabold tracking-wider text-white">
                STEP {step.number}
              </span>
              {idx < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="text-lg font-extrabold text-brand-red/40"
                >
                  →
                </span>
              )}
            </div>

            <div className="relative mx-auto aspect-[4/3] w-full max-w-[260px]">
              <Image
                src={step.image}
                alt={step.alt}
                fill
                quality={85}
                sizes="260px"
                className="object-contain drop-shadow-[0_14px_22px_rgba(82,10,56,0.12)] transition-transform duration-200 group-hover:scale-[1.03]"
              />
            </div>

            <h3 className="font-display mt-4 text-xl font-bold tracking-tight text-plum lg:text-2xl">
              {step.title}
            </h3>

            <p className="mt-1.5 text-sm font-medium leading-relaxed text-ink-muted lg:text-base">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
