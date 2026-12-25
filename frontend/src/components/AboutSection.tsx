import Image from 'next/image';

const HIGHLIGHTS = [
  '100% Screen-Free',
  'Print & Play at Home',
  'Ages 2–5',
] as const;

export function AboutSection() {
  return (
    <section
      aria-labelledby="about-kagaz-gully-heading"
      className="mx-auto max-w-7xl pt-2 pb-5 sm:py-12"
    >
      <div className="grid items-center gap-2 rounded-3xl border border-white/80 bg-gradient-to-br from-[#FFFBF8] via-[#FCF1ED] to-[#F7E3DE] p-4 sm:gap-8 sm:rounded-none sm:border-0 sm:bg-none sm:p-0 sm:shadow-none shadow-[0_10px_28px_rgba(82,10,56,0.07)] lg:grid-cols-12 lg:gap-10">
        {/* Left Story Copy */}
        <div className="space-y-2.5 sm:space-y-4 lg:col-span-5">
          <span className="inline-block rounded-full bg-[#FBE0DF] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#9C2B27] sm:bg-transparent sm:p-0 sm:text-lg sm:normal-case sm:tracking-wide sm:text-plum">
            About Kagaz Gully
          </span>

          <h2
            id="about-kagaz-gully-heading"
            className="font-display text-[1.65rem] font-bold leading-[1.06] tracking-tight text-plum sm:text-6xl lg:text-[66px]"
          >
            A whole gully on a sheet of paper.
          </h2>

          <p className="max-w-lg pt-0.5 text-sm font-medium leading-relaxed text-plum/85 sm:pt-1 sm:text-xl lg:text-[21px]">
            Kagaz means paper. A gully is a neighbourhood lane. Our printable
            activities bring that lane to the kitchen table for children aged
            2–5.
          </p>

          <div className="flex flex-wrap gap-1.5 pt-1 sm:gap-2 sm:pt-2">
            {HIGHLIGHTS.map((label) => (
              <span
                key={label}
                className="rounded-full border border-plum/10 bg-white/90 px-2.5 py-0.5 text-[10.5px] font-bold text-plum shadow-2xs sm:px-3 sm:py-1 sm:text-xs"
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Right Paper-Cut Scene */}
        <div className="relative -mt-3 flex justify-center sm:mt-0 lg:col-span-7 lg:justify-end">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-auto h-[82%] w-[82%] rounded-full bg-white/75 blur-2xl"
          />
          <div className="relative w-full max-w-[260px] sm:max-w-[460px] lg:max-w-[620px]">
            <Image
              src="/Paper-Cut%20Mango%20Market%20Village.png"
              alt="Kagaz Gully paper-cut neighbourhood lane with mango tree, house, fruit stall and character"
              width={1240}
              height={840}
              quality={85}
              sizes="(max-width: 768px) 260px, (max-width: 1200px) 460px, 620px"
              className="h-auto w-full object-contain drop-shadow-[0_18px_28px_rgba(82,10,56,0.12)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
