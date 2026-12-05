export default function ProfilesLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#141414] px-6">
      <div className="flex flex-col items-center gap-8">
        <div className="h-10 w-64 animate-pulse rounded bg-white/10" />
        <div className="flex flex-wrap justify-center gap-6">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-36 w-36 animate-pulse rounded-lg bg-white/10"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
