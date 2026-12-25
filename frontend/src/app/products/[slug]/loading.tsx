export default function ProductLoading() {
  return (
    <section className="mx-auto max-w-6xl animate-pulse pt-1 pb-6 sm:pt-2 sm:pb-8">
      <div className="mb-3 h-4 w-52 rounded-lg bg-surface sm:mb-4" />
      <div className="grid gap-7 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className="lg:col-span-6">
          <div className="aspect-[4/5] w-full rounded-3xl border border-border-soft bg-surface" />
        </div>
        <div className="space-y-4 rounded-3xl border border-border-soft bg-surface p-4 sm:p-6 lg:col-span-6">
          <div className="h-6 w-28 rounded-full bg-surface-muted" />
          <div className="h-9 w-3/4 rounded-xl bg-surface-muted" />
          <div className="h-4 w-1/2 rounded-lg bg-surface-muted" />
          <div className="h-16 w-full rounded-xl bg-surface-muted" />
          <div className="h-10 w-32 rounded-xl bg-surface-muted" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="h-11 rounded-xl bg-surface-muted" />
            <div className="h-11 rounded-xl bg-surface-muted" />
          </div>
        </div>
      </div>
    </section>
  );
}
