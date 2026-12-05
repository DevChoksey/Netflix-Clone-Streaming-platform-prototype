import Link from "next/link";
import { Suspense } from "react";
import { signInAction } from "@/app/(auth)/actions";
import { AuthForm } from "@/components/auth/AuthForm";

async function LoginFormContainer({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : "/profiles";

  return <AuthForm mode="login" action={signInAction} nextPath={nextPath} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <main className="relative flex min-h-screen flex-col bg-[#141414]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(229,9,20,0.28),transparent_55%),linear-gradient(to_bottom,rgba(0,0,0,0.65),#141414)]"
      />

      <header className="relative z-10 px-6 py-6 sm:px-10">
        <Link
          href="/"
          className="inline-block text-3xl font-black tracking-tighter text-[#e50914]"
        >
          NETFLIX
        </Link>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-16 pt-4">
        <Suspense
          fallback={
            <div className="h-[420px] w-full max-w-md animate-pulse rounded-xl border border-white/10 bg-black/70" />
          }
        >
          <LoginFormContainer searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
