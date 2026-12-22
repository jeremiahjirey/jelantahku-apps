export function PageSkeleton({ judul }: { judul: string }) {
  return (
    <main className="mx-auto w-full max-w-6xl p-8" aria-busy="true">
      <h1 className="text-[32px] font-bold leading-10">{judul}</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-xl border border-border bg-surface"
          />
        ))}
      </div>
      <div className="mt-6 h-48 animate-pulse rounded-xl border border-border bg-surface" />
    </main>
  );
}
