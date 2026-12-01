"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Link2,
  LogOut,
  Mail,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import Header from "@/components/Header";
import SignOutConfirmation from "@/components/SignOutConfirmation";
import { getAccountProfile, type AccountProfile } from "@/lib/accountProfile";
import { supabase } from "@/lib/supabase-client";
import useApp from "@/lib/useApp";

function getInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

export default function SettingsPage() {
  const { authenticatedId } = useApp();
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      setProfile(
        session?.user ? getAccountProfile(session.user) : null
      );
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isProfileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsProfileOpen(false);
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isProfileOpen]);

  const displayName = profile?.name || "HouseHub member";
  const email = profile?.email || "No email address available";
  const linksHref = authenticatedId
    ? `/home/link?id=${encodeURIComponent(authenticatedId)}`
    : null;

  return (
    <>
      <Header />

      <main className="relative min-h-[calc(100dvh-72px)] overflow-hidden bg-[#05070D] px-4 py-8 text-white sm:px-6 sm:py-11">
        <div className="pointer-events-none absolute -right-36 -top-32 size-[30rem] rounded-full bg-blue-500/[0.07] blur-[140px]" />
        <div className="pointer-events-none absolute -left-40 top-[34rem] size-[25rem] rounded-full bg-sky-500/[0.04] blur-[130px]" />

        <div className="relative mx-auto w-full max-w-5xl">
          <Link
            href="/home/project"
            className="mb-7 inline-flex items-center gap-2 rounded-lg text-xs font-medium text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={15} />
            Back
          </Link>

          <div className="mb-8 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/[0.08] text-blue-300">
              <UserRound size={20} />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-blue-300">
                HouseHub account
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Settings
              </h1>
            </div>
          </div>

          {isLoading ? (
            <div className="animate-pulse space-y-5">
              <div className="h-52 rounded-[26px] border border-white/[0.06] bg-[#0B1424]" />
              <div className="h-28 rounded-[26px] border border-white/[0.06] bg-[#0B1424]" />
            </div>
          ) : profile ? (
            <div className="space-y-5">
              <section className="relative overflow-hidden rounded-[28px] border border-blue-400/[0.12] bg-gradient-to-br from-[#11203A] via-[#0B1424] to-[#080D18] shadow-[0_24px_80px_rgba(0,0,0,0.2)]">
                <div className="pointer-events-none absolute -right-16 -top-28 size-72 rounded-full border border-blue-300/[0.065]" />
                <div className="pointer-events-none absolute -right-8 -top-20 size-52 rounded-full border border-blue-300/[0.055]" />

                <div className="relative flex flex-col gap-5 px-5 py-7 sm:flex-row sm:items-center sm:px-8 sm:py-8">
                  {profile.avatar ? (
                    <img
                      src={profile.avatar}
                      alt={`${displayName} profile`}
                      referrerPolicy="no-referrer"
                      className="size-[68px] shrink-0 rounded-[22px] border border-white/10 bg-[#101827] object-cover shadow-xl"
                    />
                  ) : (
                    <div className="flex size-[68px] shrink-0 items-center justify-center rounded-[22px] border border-blue-300/15 bg-gradient-to-br from-blue-500 to-blue-700 text-lg font-bold text-white shadow-xl">
                      {getInitials(displayName)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-blue-300/15 bg-blue-500/[0.08] px-2.5 py-1 text-[10px] font-semibold text-blue-200">
                      <ShieldCheck size={13} />
                      Account overview
                    </div>
                    <h2 className="truncate text-xl font-bold tracking-tight text-white">
                      {displayName}
                    </h2>
                    <p className="mt-1 truncate text-sm text-slate-400">
                      {email}
                    </p>
                  </div>

                  <div className="flex w-fit items-center gap-2 rounded-xl border border-blue-400/10 bg-blue-500/[0.05] px-3 py-2">
                    <span className="size-1.5 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.65)]" />
                    <span className="text-[10px] font-semibold text-blue-200">
                      Signed in
                    </span>
                  </div>
                </div>

                <div className="relative border-t border-white/[0.06] px-5 py-4 sm:px-8">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <Mail size={14} className="text-blue-300/80" />
                    <span className="truncate">{email}</span>
                  </div>
                </div>
              </section>

              {linksHref ? (
                <Link
                  href={linksHref}
                  className="group flex items-center gap-4 rounded-[26px] border border-blue-400/[0.14] bg-gradient-to-r from-blue-500/[0.075] to-[#0B1424] p-5 shadow-[0_18px_55px_rgba(0,0,0,0.16)] transition duration-200 hover:border-blue-400/30 hover:from-blue-500/[0.11] sm:p-6"
                >
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/[0.09] text-blue-300 transition group-hover:bg-blue-500/[0.15]">
                    <Link2 size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-semibold text-white">Links</h2>
                    <p className="mt-1 text-[11px] leading-5 text-slate-400">
                      Open your personal HouseHub linking QR code.
                    </p>
                  </div>
                  <ArrowRight
                    size={17}
                    className="shrink-0 text-blue-300 transition group-hover:translate-x-1"
                  />
                </Link>
              ) : (
                <div className="flex min-h-24 items-center gap-4 rounded-[26px] border border-white/[0.07] bg-[#0B1424] p-5 text-sm text-slate-400">
                  <Link2 size={20} className="text-blue-300" />
                  Your account link is loading.
                </div>
              )}

              {linksHref && (
                <Link
                  href="/home/linkUser"
                  className="group flex items-center gap-4 rounded-[26px] border border-blue-400/[0.14] bg-gradient-to-r from-blue-500/[0.075] to-[#0B1424] p-5 shadow-[0_18px_55px_rgba(0,0,0,0.16)] transition duration-200 hover:border-blue-400/30 hover:from-blue-500/[0.11] sm:p-6"
                >
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/[0.09] text-blue-300 transition group-hover:bg-blue-500/[0.15]">
                    <ShieldCheck size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-semibold text-white">
                      Linked accounts
                    </h2>
                    <p className="mt-1 text-[11px] leading-5 text-slate-400">
                      Review, block, or remove accounts connected to your projects.
                    </p>
                  </div>
                  <ArrowRight
                    size={17}
                    className="shrink-0 text-blue-300 transition group-hover:translate-x-1"
                  />
                </Link>
              )}

              <section className="flex flex-col gap-5 rounded-[26px] border border-white/[0.07] bg-[#0B1424] p-5 shadow-[0_18px_55px_rgba(0,0,0,0.14)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/[0.06] text-blue-300">
                    <LogOut size={17} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Sign out
                    </h2>
                    <p className="mt-1 max-w-md text-xs leading-5 text-slate-400">
                      Sign out of your HouseHub account on this device.
                    </p>
                  </div>
                </div>
                <SignOutConfirmation className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-400/15 bg-blue-500/[0.07] px-4 text-xs font-semibold text-blue-100 transition hover:border-blue-400/30 hover:bg-blue-500/[0.13]">
                  <LogOut size={15} />
                  Sign out
                </SignOutConfirmation>
              </section>
            </div>
          ) : (
            <section className="rounded-[28px] border border-white/[0.07] bg-[#0B1424] px-6 py-14 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-blue-400/10 bg-blue-500/[0.07] text-blue-300">
                <UserRound size={24} />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-white">
                No account found
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Sign in to view your HouseHub settings.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-blue-600 px-5 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                Go to HouseHub
              </Link>
            </section>
          )}
        </div>
      </main>

      {!isLoading && profile && (
        <>
          <button
            type="button"
            onClick={() => setIsProfileOpen(true)}
            aria-label="Open account menu"
            aria-expanded={isProfileOpen}
            className="fixed bottom-5 right-5 z-[1050] flex size-14 items-center justify-center rounded-2xl border border-blue-300/25 bg-gradient-to-br from-blue-500 to-blue-700 text-blue-50 shadow-[0_12px_40px_rgba(0,0,0,0.45)] transition hover:-translate-y-0.5 hover:from-blue-400 hover:to-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 sm:bottom-7 sm:right-7"
          >
            <UserRound size={23} strokeWidth={2.2} />
          </button>

          {isProfileOpen &&
            typeof document !== "undefined" &&
            createPortal(
              <div
                className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) {
                    setIsProfileOpen(false);
                  }
                }}
              >
                <section
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="account-menu-title"
                  className="w-full max-w-sm overflow-hidden rounded-[26px] border border-blue-300/[0.14] bg-[#0B1424] text-white shadow-[0_25px_100px_rgba(0,0,0,0.6)]"
                >
                  <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
                    <div className="flex items-center gap-2">
                      <UserRound size={16} className="text-blue-300" />
                      <h2
                        id="account-menu-title"
                        className="text-xs font-semibold text-white"
                      >
                        Account menu
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsProfileOpen(false)}
                      aria-label="Close account menu"
                      className="flex size-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 px-5 py-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-blue-300/15 bg-blue-600 text-white">
                      <UserRound size={19} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {displayName}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-400">
                        {email}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-white/[0.06] p-3">
                    {linksHref ? (
                      <Link
                        href={linksHref}
                        onClick={() => setIsProfileOpen(false)}
                        className="group flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-blue-500/[0.08]"
                      >
                        <Link2 size={17} className="text-blue-300" />
                        <span className="flex-1 text-xs font-medium text-slate-200">
                          Links
                        </span>
                        <ArrowRight
                          size={15}
                          className="text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-blue-300"
                        />
                      </Link>
                    ) : (
                      <p className="px-3 py-3 text-xs text-slate-500">
                        Account link is loading.
                      </p>
                    )}
                  </div>
                </section>
              </div>,
              document.body
            )}
        </>
      )}
    </>
  );
}
