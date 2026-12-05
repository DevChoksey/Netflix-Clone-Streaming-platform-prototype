"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type { AuthFormState } from "@/app/(auth)/actions";

interface AuthFormProps {
  mode: "login" | "signup";
  action: (
    prevState: AuthFormState,
    formData: FormData
  ) => Promise<AuthFormState>;
  nextPath?: string;
}

const INITIAL_STATE: AuthFormState = {
  error: null,
  success: null,
};

export function AuthForm({ mode, action, nextPath }: AuthFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE);
  const isSignup = mode === "signup";

  return (
    <div className="w-full max-w-md rounded-xl border border-white/10 bg-black/80 p-8 shadow-2xl backdrop-blur-md sm:p-11">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-white">
        {isSignup ? "Create Account" : "Sign In"}
      </h1>
      <p className="mb-7 text-sm text-neutral-400">
        {isSignup
          ? "Set up your full-stack streaming account with multi-profile support."
          : "Welcome back. Sign in to select your profile and continue watching."}
      </p>

      {state.error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-md border border-[#e50914]/50 bg-[#e50914]/15 px-3.5 py-3 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#e50914]" />
          <span>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-3 text-xs text-emerald-200"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <span>{state.success}</span>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

        {isSignup && (
          <div className="space-y-1.5">
            <label
              htmlFor="fullName"
              className="block text-xs font-medium text-neutral-300"
            >
              Profile Name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              minLength={2}
              maxLength={32}
              autoComplete="name"
              placeholder="e.g. Dev"
              className="w-full rounded-md border border-white/15 bg-[#222222] px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-white focus:bg-[#2a2a2a]"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-medium text-neutral-300"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="w-full rounded-md border border-white/15 bg-[#222222] px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-white focus:bg-[#2a2a2a]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="password"
            className="block text-xs font-medium text-neutral-300"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder={isSignup ? "At least 6 characters" : "Enter your password"}
            className="w-full rounded-md border border-white/15 bg-[#222222] px-4 py-3 text-sm text-white placeholder-neutral-500 outline-none transition focus:border-white focus:bg-[#2a2a2a]"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-[#e50914] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#f40612] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{isSignup ? "Creating account..." : "Signing in..."}</span>
            </>
          ) : (
            <span>{isSignup ? "Sign Up" : "Sign In"}</span>
          )}
        </button>
      </form>

      <div className="mt-7 border-t border-white/10 pt-5 text-sm text-neutral-400">
        {isSignup ? (
          <p>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-white hover:underline"
            >
              Sign in now
            </Link>
            .
          </p>
        ) : (
          <p>
            New to Netflix Clone?{" "}
            <Link
              href="/signup"
              className="font-semibold text-white hover:underline"
            >
              Sign up now
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}
