"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CircleUserRound,
  Mail,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Header from "@/components/Header";
import SignOutConfirmation from "@/components/SignOutConfirmation";
import { getAccountProfile, type AccountProfile } from "@/lib/accountProfile";
import { supabase } from "@/lib/supabase-client";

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
      <main className="relative min-h-[calc(100vh-72px)] overflow-hidden bg-[#05070D] px-4 py-8 text-white sm:px-6 sm:py-12">
        <div className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-blue-500/[0.08] blur-[120px]" />
        <div className="pointer-events-none absolute -left-40 top-72 h-80 w-80 rounded-full bg-sky-500/[0.05] blur-[110px]" />

        <div className="relative mx-auto w-full max-w-4xl">
          <Link
            href="/home/project"
            className="inline-flex items-center gap-2 rounded-lg text-xs font-medium text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={15} />
            Back to workspace
          </Link>

          <div className="mt-7 flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/[0.08] text-blue-300">
              <Settings size={21} />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-300">
                HouseHub account
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Settings
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                Review the profile details connected to your HouseHub account.
              </p>
            </div>
          </div>

          {isLoading ? (
            <section
              aria-label="Loading account details"
              className="mt-8 h-64 animate-pulse rounded-3xl border border-white/[0.07] bg-[#0B1424]"
            />
          ) : profile ? (
            <>
              <section className="mt-8 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0B1424] shadow-[0_24px_80px_rgba(0,0,0,0.22)]">
                <div className="flex flex-col gap-5 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                  <div className="flex min-w-0 items-center gap-4">
                    {profile.avatar ? (
                      <img
                        src={profile.avatar}
                        alt={`${profile.name} profile`}
                        referrerPolicy="no-referrer"
                        className="size-[68px] shrink-0 rounded-2xl border border-white/[0.08] object-cover shadow-lg shadow-black/20"
                      />
                    ) : (
                      <div className="flex size-[68px] shrink-0 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/[0.09] text-lg font-bold text-blue-200">
                        {getInitials(profile.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                        Account profile
                      </p>
                      <h2 className="mt-1 truncate text-lg font-semibold text-white">
                        {profile.name}
                      </h2>
                      <p className="mt-1 truncate text-sm text-slate-400">
                        {profile.email || "No email address available"}
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-1.5 text-[11px] font-medium text-emerald-300">
                    <Check size={13} />
                    Account connected
                  </div>
                </div>

                <div className="p-5 sm:p-7">
                  <div className="mb-5">
                    <h3 className="text-sm font-semibold text-slate-100">
                      Personal details
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      These details come from your sign-in account.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/[0.06] bg-[#080E19]/75 p-4">
                      <div className="flex items-center gap-2 text-slate-500">
                        <UserRound size={15} />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em]">
                          Name
                        </span>
                      </div>
                      <p className="mt-3 truncate text-sm font-medium text-slate-100">
                        {profile.name}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.06] bg-[#080E19]/75 p-4">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Mail size={15} />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em]">
                          Email address
                        </span>
                      </div>
                      <p className="mt-3 truncate text-sm font-medium text-slate-100">
                        {profile.email || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="mt-5 flex flex-col gap-5 rounded-3xl border border-red-400/[0.12] bg-gradient-to-br from-red-500/[0.035] to-[#0B1424] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-slate-400">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Sign out
                    </h3>
                    <p className="mt-1 max-w-md text-xs leading-5 text-slate-500">
                      End your current HouseHub session on this device.
                    </p>
                  </div>
                </div>
                <SignOutConfirmation className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-500/[0.08] px-4 text-xs font-semibold text-red-200 transition hover:border-red-400/35 hover:bg-red-500/[0.14]">
                  Sign out
                </SignOutConfirmation>
              </section>
            </>
          ) : (
            <section className="mt-8 rounded-3xl border border-white/[0.08] bg-[#0B1424] px-6 py-14 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-slate-400">
                <CircleUserRound size={24} />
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
        </div>
      </main>
    </>
  );
}
