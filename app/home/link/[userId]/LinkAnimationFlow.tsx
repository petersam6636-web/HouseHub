"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleAlert, Link2, LoaderCircle } from "lucide-react";
import { getErrorMessage } from "@/lib/errorMessage";
import { verifyAuthorizationPassword } from "@/lib/authorizationPassword";
import { supabase } from "@/lib/supabase-client";
import useApp from "@/lib/useApp";

type LinkAnimationFlowProps = {
  userId: string;
};

type LinkStatus =
  | "checking"
  | "authorizing"
  | "linking"
  | "complete"
  | "error";

const animationDuration = 5000;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function hasLink(userId: string, linkUserId: string) {
  const { data, error } = await supabase
    .from("link_user")
    .select("block")
    .eq("user_id", userId)
    .eq("link_user_id", linkUserId)
    .maybeSingle();

  if (error) throw error;

  return data?.block ? "blocked" : data ? "active" : "missing";
}

async function saveLink(userId: string, linkUserId: string) {
  const existingLink = await hasLink(userId, linkUserId);
  if (existingLink === "blocked") {
    throw new Error("This account has blocked access to its projects.");
  }
  if (existingLink === "active") return;

  const { error } = await supabase
    .from("link_user")
    .insert({ user_id: userId, link_user_id: linkUserId, block: false });

  if (!error) return;

  if (error.code === "23505") {
    const linkAfterConflict = await hasLink(userId, linkUserId);
    if (linkAfterConflict === "active") return;
    if (linkAfterConflict === "blocked") {
      throw new Error("This account has blocked access to its projects.");
    }
  }

  throw error;
}

export default function LinkAnimationFlow({
  userId,
}: LinkAnimationFlowProps) {
  const router = useRouter();
  const { authorizationPasswordReady } = useApp();
  const [status, setStatus] = useState<LinkStatus>("checking");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [authorizationError, setAuthorizationError] = useState<string | null>(
    null
  );
  const [authorizationPassword, setAuthorizationPassword] = useState("");
  const [storedPassword, setStoredPassword] = useState<string | null>(null);
  const [authenticatedUserId, setAuthenticatedUserId] = useState<string | null>(
    null
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function linkAccount() {
      setStatus("checking");
      setErrorMessage(null);

      if (!uuidPattern.test(userId)) {
        throw new Error(
          "This QR code does not contain a valid account ID. Ask the account owner to refresh their QR code."
        );
      }

      const { data, error } = await supabase.auth.getUser();
      if (error && error.name !== "AuthSessionMissingError") throw error;

      if (!data.user) {
        const nextPath = `/home/link/${encodeURIComponent(userId)}`;
        router.replace(`/home/register?next=${encodeURIComponent(nextPath)}`);
        return;
      }

      if (!authorizationPasswordReady) return;

      const { data: passwordData, error: passwordError } = await supabase
        .from("password")
        .select("password")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (passwordError) throw passwordError;
      if (!passwordData?.password) {
        throw new Error(
          "Create an authorization password before linking accounts."
        );
      }

      if (cancelled) return;
      setAuthenticatedUserId(data.user.id);
      setStoredPassword(passwordData.password);
      setStatus("authorizing");
    }

    void linkAccount().catch((error: unknown) => {
      console.error("Unable to link HouseHub accounts.", error);
      if (cancelled) return;
      setErrorMessage(
        getErrorMessage(error, "Please check your connection and try again.")
      );
      setStatus("error");
    });

    return () => {
      cancelled = true;
    };
  }, [attempt, authorizationPasswordReady, router, userId]);

  async function handleAuthorize(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthorizationError(null);

    if (!storedPassword || !authenticatedUserId) {
      setAuthorizationError(
        "Your authorization settings are unavailable. Please try again."
      );
      return;
    }

    setIsVerifying(true);
    try {
      const { data: currentSession, error: sessionError } =
        await supabase.auth.getUser();
      if (sessionError) throw sessionError;
      if (currentSession.user?.id !== authenticatedUserId) {
        throw new Error("Your sign-in session changed. Please start again.");
      }

      const isAuthorized = await verifyAuthorizationPassword(
        authorizationPassword,
        storedPassword
      );
      if (!isAuthorized) {
        setAuthorizationError("That password does not match. Please try again.");
        return;
      }

      setStatus("linking");
      const animationDelay = new Promise<void>((resolve) => {
        window.setTimeout(resolve, animationDuration);
      });
      const [linkResult] = await Promise.allSettled([
        saveLink(authenticatedUserId, userId),
        animationDelay,
      ]);

      if (linkResult.status === "rejected") throw linkResult.reason;

      setAuthorizationPassword("");
      setStatus("complete");
    } catch (error) {
      console.error("Unable to authorize the HouseHub account link.", error);
      setErrorMessage(
        getErrorMessage(error, "Please check your connection and try again.")
      );
      setStatus("error");
    } finally {
      setIsVerifying(false);
    }
  }

  const isComplete = status === "complete";
  const isError = status === "error";

  return (
    <main
      data-user-id={userId}
      aria-label="Account linking animation"
      className="flex min-h-[calc(100dvh-72px)] items-center justify-center overflow-hidden bg-[#05070D] px-5 py-12 text-white"
    >
      <style>{`
        @keyframes link-progress {
          from { width: 0; }
          to { width: 100%; }
        }
        @keyframes link-orbit {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <section
        className="w-full max-w-md rounded-[28px] border border-blue-400/[0.12] bg-gradient-to-b from-[#0D192B] to-[#080D18] px-6 py-10 text-center shadow-[0_24px_90px_rgba(0,0,0,0.4)] sm:px-10"
        aria-live="polite"
      >
        <div className="relative mx-auto flex size-28 items-center justify-center">
          {!isComplete && !isError && (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-1 rounded-full border border-blue-400/20"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-transparent border-t-blue-400/70"
                style={{ animation: "link-orbit 2s linear infinite" }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-3 rounded-full border border-blue-400/10"
              />
            </>
          )}
          <div
            className={`flex size-16 items-center justify-center rounded-[22px] border ${
              isComplete
                ? "border-emerald-300/25 bg-emerald-400/10 text-emerald-300"
                : isError
                  ? "border-red-300/25 bg-red-400/10 text-red-300"
                  : "border-blue-300/20 bg-blue-500/10 text-blue-300"
            }`}
          >
            {isComplete ? (
              <Link2 size={26} />
            ) : isError ? (
              <CircleAlert size={26} />
            ) : (
              <LoaderCircle size={26} className="animate-spin" />
            )}
          </div>
        </div>

        <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-300">
          HouseHub account link
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          {isComplete
            ? "You're connected"
            : isError
              ? "We couldn't finish linking"
              : "Connecting your account"}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-400">
          {isComplete
            ? "Your account is linked. Your available projects are ready to view."
            : isError
              ? errorMessage
              : status === "authorizing"
              ? "Enter your link password to approve this account link. This is separate from the password for any individual project."
              : status === "checking"
                ? "Checking your sign-in before securely connecting accounts."
                : "Saving your secure account link. This usually takes a few seconds."}
        </p>

        {status === "authorizing" && (
          <form onSubmit={handleAuthorize} className="mt-7 space-y-4">
            <label className="block text-left text-xs font-medium text-slate-300">
              Link authorization password
              <input
                type="password"
                autoComplete="current-password"
                value={authorizationPassword}
                onChange={(event) => setAuthorizationPassword(event.target.value)}
                required
                disabled={isVerifying}
                className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-black/20 px-4 text-sm text-white outline-none transition focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/10 disabled:opacity-60"
                placeholder="Enter your link password"
              />
            </label>
            {authorizationError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-300/15 bg-rose-400/[0.07] px-3 py-2.5 text-left text-xs leading-5 text-rose-200"
              >
                {authorizationError}
              </p>
            )}
            <button
              type="submit"
              disabled={isVerifying || !authorizationPassword}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-wait disabled:opacity-60"
            >
              {isVerifying && (
                <LoaderCircle size={16} className="animate-spin" />
              )}
              {isVerifying ? "Verifying..." : "Verify and link account"}
              {!isVerifying && <ArrowRight size={16} />}
            </button>
          </form>
        )}

        {status === "linking" && (
          <div
            className="mt-8 h-1 overflow-hidden rounded-full bg-white/[0.07]"
            role="progressbar"
            aria-label="Linking account"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-300"
              style={{
                animation: `link-progress ${animationDuration}ms linear forwards`,
              }}
            />
          </div>
        )}

        {isComplete ? (
          <button
            type="button"
            onClick={() => router.push("/home/project")}
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            Go to your projects
            <ArrowRight size={16} />
          </button>
        ) : isError ? (
          <button
            type="button"
            onClick={() => {
              setAuthorizationPassword("");
              setAttempt((current) => current + 1);
            }}
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-5 text-sm font-semibold text-white transition hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            Try again
          </button>
        ) : (
          <p className="mt-7 text-xs text-slate-500">
            Please keep this page open while we finish.
          </p>
        )}
      </section>
    </main>
  );
}
