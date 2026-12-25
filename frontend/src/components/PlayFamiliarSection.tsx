import Image from 'next/image';

export function PlayFamiliarSection() {
  return (
    <section
      aria-labelledby="play-familiar-heading"
      className="mx-auto max-w-7xl pt-2 pb-3 sm:pt-10 sm:pb-5 lg:pt-12 lg:pb-6"
    >
      <div className="grid items-center gap-4 rounded-3xl border border-white/80 bg-gradient-to-br from-[#FFFBF8] via-[#FCF1ED] to-[#F7E3DE] p-4 shadow-[0_10px_28px_rgba(82,10,56,0.07)] sm:gap-8 sm:rounded-none sm:border-0 sm:bg-none sm:p-0 sm:shadow-none lg:grid-cols-12 lg:gap-12">
        {/* Left Photo Card */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[16/9] w-full max-w-[560px] overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-[var(--shadow-nav)] sm:rounded-3xl">
            <Image
              src="/Screenshot%202026-12-13%20232419.png"
              alt="Parent and child crafting a paper character together at a table"
              fill
              quality={85}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
              className="object-cover"
            />
          </div>
        </div>

        {/* Right Story Copy */}
        <div className="space-y-2 sm:space-y-4 lg:col-span-6">
          <h2
            id="play-familiar-heading"
            className="font-display text-[1.55rem] font-bold leading-[1.08] tracking-tight text-plum sm:text-5xl lg:text-[56px]"
          >
            Play starts with{' '}
            <br className="hidden lg:inline" />
            the familiar
          </h2>

          <p className="max-w-lg text-pretty text-[13px] font-medium leading-[1.45] text-plum/85 sm:text-xl sm:leading-relaxed">
            A roti in the rasoi. A story from Nani. A turn as the shopkeeper.
            Each pack gives children something they recognise and a new way to
            play with it.
          </p>
        </div>
      </div>
    </section>
  );
}
