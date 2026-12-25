export default function CollectionLoading() {
  return (
    <section className="mx-auto max-w-6xl animate-pulse py-4 sm:py-8">
      <div className="mb-6 space-y-2">
        <div className="h-8 w-56 rounded-xl bg-surface" />
        <div className="h-4 w-80 rounded-lg bg-surface" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-72 rounded-3xl border border-border-soft bg-surface"
          />
        ))}
      </div>
    </section>
  );
}
