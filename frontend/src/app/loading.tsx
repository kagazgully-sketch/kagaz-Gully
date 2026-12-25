export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse space-y-6 py-4 sm:py-8">
      <div className="h-8 w-48 rounded-2xl bg-surface" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-64 rounded-3xl border border-border-soft bg-surface"
          />
        ))}
      </div>
    </div>
  );
}
