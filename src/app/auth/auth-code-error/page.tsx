import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function AuthCodeErrorPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#141414] px-6 py-16 text-center">
      <div className="w-full max-w-md space-y-5 rounded-xl border border-white/10 bg-[#181818] p-8 shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e50914]/15 text-[#e50914]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-white">
          Authentication Link Invalid or Expired
        </h1>
        <p className="text-sm leading-relaxed text-neutral-300">
          Your sign-in or verification link could not be verified. Please request a
          new link by signing in or creating your account again.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/login"
            className="rounded-md bg-[#e50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#f40612]"
          >
            Back to Sign In
          </Link>
          <Link
            href="/signup"
            className="rounded-md border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-neutral-200 transition hover:bg-white/10"
          >
            Create Account
          </Link>
        </div>
      </div>
    </main>
  );
}
