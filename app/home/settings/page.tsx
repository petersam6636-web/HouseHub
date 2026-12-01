"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CircleUserRound,
  Globe2,
  KeyRound,
  Mail,
  Monitor,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import Header from "@/components/Header";
import SignOutConfirmation from "@/components/SignOutConfirmation";
import { getAccountProfile, type AccountProfile } from "@/lib/accountProfile";
import { supabase } from "@/lib/supabase-client";

function getProviderName(provider: string) {
  switch (provider.toLowerCase()) {
    case "google":
      return "Google";
    case "github":
      return "GitHub";
    case "email":
      return "Email";
    default:
      return provider;
  }
}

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
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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

  return (
    <>
      <Header />
      <main className="relative min-h-[calc(100vh-72px)] overflow-hidden bg-[#05070D] px-4 py-7 text-white sm:px-6 sm:py-10">
        <div className="pointer-events-none absolute -right-36 -top-20 h-[30rem] w-[30rem] rounded-full bg-blue-500/[0.09] blur-[130px]" />
        <div className="pointer-events-none absolute -left-44 top-[30rem] h-[26rem] w-[26rem] rounded-full bg-indigo-500/[0.045] blur-[130px]" />

        <div className="relative mx-auto w-full max-w-6xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/home/project"
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition hover:text-white"
            >
              <ArrowLeft size={15} />
              Back to workspace
            </Link>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/15 bg-blue-500/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200">
              <Sparkles size={13} />
              Account center
            </span>
          </div>

          <section className="relative isolate overflow-hidden rounded-[30px] border border-blue-300/[0.13] bg-gradient-to-br from-[#112647] via-[#0B1729] to-[#0A1220] px-6 py-7 shadow-[0_24px_90px_rgba(0,0,0,0.28)] sm:px-9 sm:py-9">
            <div className="pointer-events-none absolute -right-12 -top-28 -z-10 size-80 rounded-full border border-blue-200/[0.08]" />
            <div className="pointer-events-none absolute -right-2 -top-16 -z-10 size-60 rounded-full border border-blue-200/[0.07]" />
            <div className="pointer-events-none absolute -right-20 top-10 -z-10 size-48 rounded-full bg-blue-500/[0.08] blur-3xl" />

            <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-300">
                  HouseHub account
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-[-0.045em] text-white sm:text-4xl">
                  Settings
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300/80">
                  Your account details and HouseHub essentials, gathered in one
                  calm, easy-to-scan space.
                </p>
              </div>

              <div className="flex w-fit items-center gap-3 rounded-2xl border border-white/[0.09] bg-[#07101D]/55 px-4 py-3 backdrop-blur">
                <div className="flex size-10 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-400/[0.07] text-emerald-300">
                  <Check size={18} />
                </div>
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-slate-500">
                    Account status
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-100">
                    Connected and active
                  </p>
                </div>
              </div>
            </div>
          </section>

          {isLoading ? (
            <div className="mt-6 grid animate-pulse gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.75fr)]">
              <div className="h-[390px] rounded-3xl border border-white/[0.07] bg-[#0B1424]" />
              <div className="h-[390px] rounded-3xl border border-white/[0.07] bg-[#0B1424]" />
            </div>
          ) : profile ? (
            <>
              <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.75fr)]">
                <section className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0B1424] shadow-[0_20px_70px_rgba(0,0,0,0.2)]">
                  <div className="relative h-28 overflow-hidden bg-gradient-to-r from-blue-600/30 via-sky-500/15 to-indigo-500/20">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(96,165,250,0.22),transparent_35%)]" />
                    <div className="absolute -right-5 -top-24 size-64 rounded-full border border-white/[0.08]" />
                    <div className="absolute right-8 -top-16 size-48 rounded-full border border-white/[0.07]" />
                    <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-blue-300/25 to-transparent" />
                  </div>

                  <div className="px-5 pb-6 sm:px-7">
                    <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
                      {profile.avatar ? (
                        <img
                          src={profile.avatar}
                          alt={`${profile.name} profile`}
                          referrerPolicy="no-referrer"
                          className="size-[76px] rounded-[22px] border-4 border-[#0B1424] bg-[#101827] object-cover shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
                        />
                      ) : (
                        <div className="flex size-[76px] items-center justify-center rounded-[22px] border-4 border-[#0B1424] bg-gradient-to-br from-blue-500 to-blue-700 text-blue-50 shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
                          <UserRound size={27} />
                        </div>
                      )}
                      <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-blue-300/15 bg-blue-500/[0.08] px-3 py-1.5 text-[10px] font-semibold text-blue-200">
                        <BadgeCheck size={13} />
                        HouseHub member
                      </div>
                    </div>

                    <div className="mt-4">
                      <h2 className="truncate text-xl font-bold tracking-tight text-white">
                        {profile.name}
                      </h2>
                      <p className="mt-1 truncate text-sm text-slate-400">
                        {profile.email || "No email address available"}
                      </p>
                    </div>

                    <div className="mt-7 flex items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100">
                          Personal information
                        </h3>
                        <p className="mt-1 text-[11px] leading-5 text-slate-500">
                          Details provided by your sign-in account.
                        </p>
                      </div>
                      <span className="hidden rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.13em] text-slate-500 sm:inline-flex">
                        Read only
                      </span>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#080E19]/75 p-4">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/[0.07] text-blue-300">
                          <UserRound size={16} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                            Full name
                          </p>
                          <p className="mt-1 truncate text-sm font-medium text-slate-100">
                            {profile.name}
                          </p>
                        </div>
                        <span className="text-[10px] text-slate-600">Profile</span>
                      </div>

                      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#080E19]/75 p-4">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/[0.07] text-blue-300">
                          <Mail size={16} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                            Email address
                          </p>
                          <p className="mt-1 truncate text-sm font-medium text-slate-100">
                            {profile.email || "Not provided"}
                          </p>
                        </div>
                        <span className="text-[10px] text-slate-600">Login</span>
                      </div>

                      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-[#080E19]/75 p-4">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/[0.07] text-blue-300">
                          <KeyRound size={16} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                            Sign-in method
                          </p>
                          <p className="mt-1 truncate text-sm font-medium capitalize text-slate-100">
                            {getProviderName(profile.provider)}
                          </p>
                        </div>
                        <span className="text-[10px] text-slate-600">Secure</span>
                      </div>
                    </div>
                  </div>
                </section>

                <div className="space-y-5">
                  <section className="rounded-3xl border border-white/[0.08] bg-[#0B1424] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.18)] sm:p-6">
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/15 bg-emerald-400/[0.06] text-emerald-300">
                        <ShieldCheck size={19} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          Account protection
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Your account is managed through secure sign-in.
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between rounded-2xl border border-emerald-400/[0.1] bg-emerald-400/[0.035] px-4 py-3">
                      <span className="text-xs text-slate-300">
                        Current session
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-300">
                        <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
                        Active
                      </span>
                    </div>
                  </section>

                  <section className="rounded-3xl border border-white/[0.08] bg-[#0B1424] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.18)] sm:p-6">
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-500/[0.07] text-blue-300">
                        <Settings size={18} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          Workspace defaults
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Your HouseHub experience at a glance.
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 space-y-1">
                      <div className="flex items-center gap-3 rounded-xl px-2 py-3">
                        <Monitor size={15} className="text-slate-500" />
                        <span className="flex-1 text-xs text-slate-400">
                          Appearance
                        </span>
                        <span className="text-xs font-medium text-slate-200">
                          Dark
                        </span>
                      </div>
                      <div className="flex items-center gap-3 rounded-xl border-t border-white/[0.05] px-2 py-3">
                        <Globe2 size={15} className="text-slate-500" />
                        <span className="flex-1 text-xs text-slate-400">
                          Language
                        </span>
                        <span className="text-xs font-medium text-slate-200">
                          English
                        </span>
                      </div>
                    </div>
                  </section>

                  <div className="rounded-3xl border border-blue-400/[0.1] bg-gradient-to-br from-blue-500/[0.07] to-[#0B1424] p-5">
                    <div className="flex items-center gap-2 text-blue-200">
                      <CircleUserRound size={16} />
                      <p className="text-xs font-semibold">Your space, connected</p>
                    </div>
                    <p className="mt-2 text-[11px] leading-5 text-slate-400">
                      Your profile helps keep your HouseHub workspace connected
                      to the right account.
                    </p>
                  </div>
                </div>
              </div>

              <section className="mt-5 flex flex-col gap-5 rounded-3xl border border-red-400/[0.12] bg-gradient-to-r from-red-500/[0.04] via-[#0B1424] to-[#0B1424] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-red-300/10 bg-red-500/[0.06] text-red-200">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Sign out of this device
                    </h3>
                    <p className="mt-1 max-w-md text-xs leading-5 text-slate-500">
                      End your current HouseHub session. You can securely sign
                      back in at any time.
                    </p>
                  </div>
                </div>
                <SignOutConfirmation className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-500/[0.08] px-4 text-xs font-semibold text-red-200 transition hover:border-red-400/35 hover:bg-red-500/[0.14]">
                  Sign out
                </SignOutConfirmation>
              </section>
            </>
          ) : (
            <section className="mt-6 rounded-3xl border border-white/[0.08] bg-[#0B1424] px-6 py-14 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/[0.08] text-blue-200">
                <UserRound size={24} />
              </div>
              <h2 className="mt-4 text-base font-semibold text-white">
                No signed-in account
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Sign in to view your account settings.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                Go to HouseHub
              </Link>
            </section>
          )}

          <p className="mt-7 text-center text-[10px] text-slate-600">
            HouseHub account center
          </p>
        </div>
      </main>
    </>
  );
}
