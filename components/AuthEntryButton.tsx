"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, X } from "lucide-react";
import Link from 'next/link'
import { supabase } from "@/lib/supabase-client";

type Props = {
  children: ReactNode;
  className: string;
  ariaLabel?: string;
};

export default function AuthEntryButton({
  children,
  className,
  ariaLabel,
}: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<
    "checking" | "google" | null
  >(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !pendingAction) setIsOpen(false);
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen, pendingAction]);

  async function handleEntryClick() {
    if (pendingAction) return;

    setPendingAction("checking");
    setErrorMessage(null);

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      if (!sessionData.session) {
        setIsOpen(true);
        return;
      }

      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError) throw userError;

      if (userData.user) {
        router.push("/home/project");
        return;
      }

      setIsOpen(true);
    } catch (error) {
      console.error("Unable to verify the HouseHub sign-in session.", error);
      setErrorMessage(
        "We could not verify your sign-in. Continue with Google or try email sign-in."
      );
      setIsOpen(true);
    } finally {
      setPendingAction(null);
    }
  }

  async function handleGoogleSignIn() {
    setPendingAction("google");
    setErrorMessage(null);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: new URL("/home/project", window.location.origin).toString(),
        },
      });

      if (error) throw error;
    } catch (error) {
      console.error("Unable to start Google sign-in.", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to start Google sign-in. Please try again."
      );
      setPendingAction(null);
    }
  }

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => void handleEntryClick()}
        disabled={pendingAction !== null}
        aria-label={ariaLabel}
        aria-busy={pendingAction === "checking"}
      >
        {pendingAction === "checking" ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          children
        )}
      </button>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-5"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !pendingAction) {
                setIsOpen(false);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="househub-auth-title"
              className="w-full max-w-md rounded-[26px] border border-white/[0.09] bg-[#0b1424] p-5 text-white shadow-[0_28px_100px_rgba(0,0,0,0.7)] sm:p-7"
              style={{ animation: "househubAuthModalIn 200ms ease-out both" }}
            >
              <style>{`
                @keyframes househubAuthModalIn {
                  from { opacity: 0; transform: translateY(10px) scale(0.98); }
                  to { opacity: 1; transform: translateY(0) scale(1); }
                }
              `}</style>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-300">
                    Welcome to HouseHub
                  </p>
                  <h2
                    id="househub-auth-title"
                    className="mt-2 text-xl font-bold tracking-tight"
                  >
                    Your home, better managed.
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Sign in or create your account to explore your projects.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={pendingAction !== null}
                  aria-label="Close sign-in options"
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-slate-400 transition hover:text-white disabled:opacity-50"
                >
                  <X size={17} />
                </button>
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="mt-5 rounded-xl border border-red-400/15 bg-red-500/[0.06] px-3.5 py-3 text-xs leading-5 text-red-300"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                disabled={pendingAction !== null}
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-white/[0.10] bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 disabled:cursor-wait disabled:opacity-60"
              >
                {pendingAction === "google" ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    className="size-5"
                  >
                    <path
                      fill="#4285F4"
                      d="M19.6 10.23c0-.68-.06-1.36-.18-2H10v3.79h5.39a4.62 4.62 0 0 1-2 3.03v2.47h3.23c1.9-1.75 2.98-4.33 2.98-7.29Z"
                    />
                    <path
                      fill="#34A853"
                      d="M10 20c2.7 0 4.97-.9 6.62-2.48l-3.23-2.47c-.9.6-2.05.96-3.39.96-2.6 0-4.8-1.76-5.59-4.13H1.08v2.55A10 10 0 0 0 10 20Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M4.41 11.88a6.02 6.02 0 0 1 0-3.76V5.57H1.08a10 10 0 0 0 0 8.86l3.33-2.55Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M10 3.99c1.47 0 2.79.5 3.82 1.5l2.86-2.86C14.96.99 12.7 0 10 0a10 10 0 0 0-8.92 5.57l3.33 2.55C5.2 5.75 7.4 3.99 10 3.99Z"
                    />
                  </svg>
                )}
                {pendingAction === "google"
                  ? "Connecting to Google..."
                  : "Continue with Google"}
              </button>

              <p className="mt-3 text-center text-[11px] leading-5 text-slate-500">
                Google will sign you in or create your account securely.
              </p>
              <Link
                href="/home/register"
                onClick={() => setIsOpen(false)}
                className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-blue-400/25 hover:bg-white/[0.06] hover:text-white"
              >
                Use email instead
                <ArrowRight size={14} />
              </Link>
            </section>
          </div>,
          document.body
        )}
    </>
  );
}
