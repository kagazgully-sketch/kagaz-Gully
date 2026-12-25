export default function BundlesLoading() {
  return (
    <section className="mx-auto max-w-6xl animate-pulse space-y-6 pt-1 pb-8 sm:pt-2">
      <div className="h-28 w-full rounded-3xl bg-surface sm:h-40" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-52 rounded-2xl border border-border-soft bg-surface"
            />
          ))}
        </div>
        <div className="h-80 rounded-3xl border border-border-soft bg-surface lg:col-span-4" />
      </div>
    </section>
  );
}
