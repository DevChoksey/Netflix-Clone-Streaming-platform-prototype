export default function BrowseLoading() {
  return (
    <div className="min-h-screen bg-[#141414]">
      <div className="h-[72vh] w-full animate-pulse bg-neutral-900" />
      <div className="mx-auto -mt-14 max-w-7xl space-y-8 px-4 sm:px-8">
        {[0, 1, 2].map((row) => (
          <div key={row} className="space-y-3">
            <div className="h-6 w-48 animate-pulse rounded bg-white/10" />
            <div className="flex gap-3.5 overflow-hidden">
              {[0, 1, 2, 3, 4].map((card) => (
                <div
                  key={card}
                  className="aspect-video w-[260px] shrink-0 animate-pulse rounded-md bg-white/5"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
