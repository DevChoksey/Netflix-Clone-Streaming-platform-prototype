export default function MyListLoading() {
  return (
    <div className="min-h-screen bg-[#141414] px-6 pt-28">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="h-10 w-56 animate-pulse rounded bg-white/10" />
        <div className="flex flex-wrap gap-4">
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className="aspect-[2/3] w-[170px] animate-pulse rounded-md bg-white/5"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
