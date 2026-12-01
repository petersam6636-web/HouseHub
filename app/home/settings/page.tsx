
"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  ChevronRight,
  CircleHelp,
  Clock3,
  Database,
  Languages,
  LogOut,
  Mail,
  Monitor,
  Moon,
  Settings2,
  ShieldCheck,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";

import Header from "@/components/Header";
import SignOutConfirmation from "@/components/SignOutConfirmation";

import {
  getAccountProfile,
  type AccountProfile,
} from "@/lib/accountProfile";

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

type SettingRowProps = {
  icon: ReactNode;
  title: string;
  description: string;
  detail?: string;
};

function SettingRow({
  icon,
  title,
  description,
  detail = "Coming soon",
}: SettingRowProps) {
  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-white/[0.045] bg-[#080F1C]/70 px-3.5 py-3.5 transition duration-200 hover:border-blue-400/[0.12] hover:bg-[#0D1728] sm:px-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.025] text-slate-400 transition group-hover:border-blue-400/10 group-hover:bg-blue-500/[0.06] group-hover:text-blue-300">
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-[13px] font-medium text-slate-200">
          {title}
        </h3>

        <p className="mt-1 text-[11px] leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <span className="hidden shrink-0 rounded-lg border border-white/[0.055] bg-white/[0.025] px-2 py-1 text-[9px] font-medium text-slate-500 sm:inline-flex">
        {detail}
      </span>

      <ChevronRight
        size={15}
        className="shrink-0 text-slate-700"
      />
    </div>
  );
}

type SettingsSectionProps = {
  title: string;
  description: string;
  children: ReactNode;
};

function SettingsSection({
  title,
  description,
  children,
}: SettingsSectionProps) {
  return (
    <section className="rounded-[26px] border border-white/[0.065] bg-[#0B1424]/90 p-4 shadow-[0_18px_60px_rgba(0,0,0,0.12)] sm:p-5">
      <div className="mb-4 px-1">
        <h2 className="text-sm font-semibold text-white">
          {title}
        </h2>

        <p className="mt-1 text-[11px] leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <div className="space-y-2">
        {children}
      </div>
    </section>
  );
}

export default function SettingsPage() {
  const [profile, setProfile] =
    useState<AccountProfile | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);

  // Load the current signed-in user.
  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      setProfile(
        session?.user
          ? getAccountProfile(session.user)
          : null
      );

      setIsLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Floating account button opacity.
  useEffect(() => {
    const handleScroll = () => {
      setIsAtTop(window.scrollY <= 12);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close the account popup with Escape.
  useEffect(() => {
    if (!isProfileOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isProfileOpen]);

  const name = profile?.name || "HouseHub member";
  const email = profile?.email || "No email available";

  return (
    <>
      <Header />

      <main className="relative min-h-[calc(100dvh-72px)] overflow-hidden bg-[#050914] px-3 py-7 text-white sm:px-6 sm:py-10">
        {/* Background atmosphere */}
        <div className="pointer-events-none absolute -right-40 -top-40 size-[30rem] rounded-full bg-blue-500/[0.065] blur-[140px]" />

        <div className="pointer-events-none absolute -left-40 top-[35rem] size-[26rem] rounded-full bg-sky-500/[0.04] blur-[130px]" />

        <div className="relative mx-auto w-full max-w-5xl">
          {/* Heading */}
          <div className="mb-8">
            <Link
              href="/home"
              className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-white"
            >
              <ArrowLeft size={15} />
              Back to workspace
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/[0.08] text-blue-300">
                <Settings2 size={20} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Settings
                </h1>

                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  Your account, preferences, and workspace.
                </p>
              </div>
            </div>
          </div>

          {/* Loading state */}
          {isLoading ? (
            <div className="animate-pulse space-y-5">
              <div className="h-44 rounded-[26px] border border-white/[0.06] bg-[#0B1424]" />

              <div className="grid gap-5 md:grid-cols-2">
                <div className="h-72 rounded-[26px] border border-white/[0.06] bg-[#0B1424]" />
                <div className="h-72 rounded-[26px] border border-white/[0.06] bg-[#0B1424]" />
              </div>
            </div>
          ) : profile ? (
            <div className="space-y-5">
              {/* Account overview */}
              <section className="relative overflow-hidden rounded-[28px] border border-blue-400/[0.12] bg-gradient-to-br from-[#11203A] via-[#0B1424] to-[#080D18] shadow-[0_24px_80px_rgba(0,0,0,0.2)]">
                <div className="pointer-events-none absolute -right-16 -top-28 size-72 rounded-full border border-blue-300/[0.065]" />

                <div className="pointer-events-none absolute -right-8 -top-20 size-52 rounded-full border border-blue-300/[0.055]" />

                <div className="relative flex flex-col gap-5 px-5 py-7 sm:flex-row sm:items-center sm:px-8 sm:py-8">
                  {profile.avatar ? (
                    <img
                      src={profile.avatar}
                      alt={`${name} profile`}
                      referrerPolicy="no-referrer"
                      className="size-[68px] shrink-0 rounded-[22px] border border-white/10 bg-[#101827] object-cover shadow-xl"
                    />
                  ) : (
                    <div className="flex size-[68px] shrink-0 items-center justify-center rounded-[22px] border border-blue-300/15 bg-gradient-to-br from-blue-500 to-blue-700 text-lg font-bold text-white shadow-xl">
                      {getInitials(name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-blue-300/15 bg-blue-500/[0.08] px-2.5 py-1 text-[10px] font-semibold text-blue-200">
                      <BadgeCheck size={13} />
                      Account overview
                    </div>

                    <h2 className="truncate text-xl font-bold tracking-tight text-white">
                      {name}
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
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <ShieldCheck size={14} className="text-blue-300/70" />

                    <span>
                      Your account information is managed by your sign-in provider.
                    </span>
                  </div>
                </div>
              </section>

              {/* Settings groups */}
              <div className="grid items-start gap-5 lg:grid-cols-2">
                <div className="space-y-5">
                  <SettingsSection
                    title="Your account"
                    description="Your personal details and account access."
                  >
                    <SettingRow
                      icon={<UserRound size={17} />}
                      title="Personal information"
                      description="Your name, email, and profile details."
                      detail="Profile"
                    />

                    <SettingRow
                      icon={<Clock3 size={17} />}
                      title="Account activity"
                      description="Recent sign-ins and account activity."
                    />

                    <SettingRow
                      icon={<ShieldCheck size={17} />}
                      title="Security & privacy"
                      description="Account protection and privacy preferences."
                    />
                  </SettingsSection>

                  <SettingsSection
                    title="Preferences"
                    description="Personalize how HouseHub looks and feels."
                  >
                    <SettingRow
                      icon={<Bell size={17} />}
                      title="Notifications"
                      description="Updates, reminders, and notification preferences."
                    />

                    <SettingRow
                      icon={<Monitor size={17} />}
                      title="Appearance"
                      description="Theme, display, and visual preferences."
                      detail="Dark"
                    />

                    <SettingRow
                      icon={<Languages size={17} />}
                      title="Language"
                      description="Choose your preferred application language."
                      detail="English"
                    />
                  </SettingsSection>
                </div>

                <div className="space-y-5">
                  <SettingsSection
                    title="Workspace"
                    description="Manage your HouseHub workspace experience."
                  >
                    <SettingRow
                      icon={<UsersRound size={17} />}
                      title="Workspace preferences"
                      description="Your workspace layout and default settings."
                    />

                    <SettingRow
                      icon={<Settings2 size={17} />}
                      title="Workspace organization"
                      description="Organize your workspace and personal setup."
                    />

                    <SettingRow
                      icon={<Database size={17} />}
                      title="Data & storage"
                      description="Your data, storage, and account information."
                    />
                  </SettingsSection>

                  <SettingsSection
                    title="Support"
                    description="Find help and learn more about HouseHub."
                  >
                    <SettingRow
                      icon={<CircleHelp size={17} />}
                      title="Help & support"
                      description="Guides, support resources, and assistance."
                    />

                    <SettingRow
                      icon={<Mail size={17} />}
                      title="Contact support"
                      description="Get in touch when you need help."
                    />
                  </SettingsSection>

                  {/* Functional link */}
                  <Link
                    href="/home/links"
                    className="group flex items-center gap-3 rounded-[24px] border border-blue-400/[0.13] bg-gradient-to-r from-blue-500/[0.075] to-[#0B1424] p-5 transition duration-200 hover:border-blue-400/25 hover:from-blue-500/[0.11]"
                  >
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/[0.08] text-blue-300">
                      <ArrowUpRight size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-white">
                        Settings & links
                      </h3>

                      <p className="mt-1 text-[11px] leading-5 text-slate-500">
                        Explore useful HouseHub links and settings.
                      </p>
                    </div>

                    <ChevronRight
                      size={17}
                      className="shrink-0 text-slate-600 transition group-hover:translate-x-1 group-hover:text-blue-300"
                    />
                  </Link>
                </div>
              </div>

              {/* Footer note */}
              <div className="rounded-2xl border border-white/[0.045] bg-[#080E19]/70 px-4 py-3.5">
                <p className="text-center text-[10px] leading-5 text-slate-600">
                  Some preferences are displayed for your future settings experience.
                  Additional controls will become available as HouseHub evolves.
                </p>
              </div>
            </div>
          ) : (
            <section className="rounded-[28px] border border-white/[0.07] bg-[#0B1424] px-6 py-14 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-blue-400/10 bg-blue-500/[0.07] text-blue-300">
                <UserRound size={24} />
              </div>

              <h2 className="mt-4 text-lg font-semibold text-white">
                No account found
              </h2>

              <p className="mt-2 text-sm text-slate-500">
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

          <p className="mt-8 text-center text-[10px] font-medium tracking-[0.16em] text-slate-600">
            HOUSEHUB · YOUR WORKSPACE
          </p>
        </div>
      </main>

      {/* Floating account button */}
      {!isLoading && profile && (
        <>
          <button
            type="button"
            onClick={() => setIsProfileOpen((open) => !open)}
            aria-label="Open account menu"
            aria-expanded={isProfileOpen}
            className={`fixed bottom-5 right-5 z-[60] flex size-14 items-center justify-center overflow-hidden rounded-2xl border border-blue-300/20 bg-[#0B1424] text-white shadow-[0_12px_40px_rgba(0,0,0,0.45)] transition-all duration-500 ease-out hover:scale-105 hover:border-blue-300/40 sm:bottom-7 sm:right-7 ${
              isAtTop ? "opacity-100" : "opacity-20"
            }`}
          >
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt="Account"
                referrerPolicy="no-referrer"
                className="size-full object-cover"
              />
            ) : (
              <UserRound size={23} className="text-blue-200" />
            )}

            <span className="absolute bottom-1 right-1 size-2.5 rounded-full border-2 border-[#0B1424] bg-blue-400" />
          </button>

          {/* Account popup */}
          {isProfileOpen && (
            <>
              <button
                type="button"
                aria-label="Close account menu"
                onClick={() => setIsProfileOpen(false)}
                className="fixed inset-0 z-[55] cursor-default bg-black/25 backdrop-blur-[2px]"
              />

              <section className="fixed bottom-[88px] right-4 z-[60] w-[calc(100%-32px)] max-w-[360px] overflow-hidden rounded-[26px] border border-blue-300/[0.14] bg-[#0B1424] shadow-[0_25px_100px_rgba(0,0,0,0.6)] animate-in fade-in slide-in-from-bottom-3 duration-200 sm:bottom-24 sm:right-7">
                {/* Popup header */}
                <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
                  <div className="flex items-center gap-2">
                    <UserRound size={16} className="text-blue-300" />

                    <span className="text-xs font-semibold text-white">
                      Account menu
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsProfileOpen(false)}
                    aria-label="Close"
                    className="flex size-8 items-center justify-center rounded-xl text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* User profile */}
                <div className="flex items-center gap-3 px-5 py-4">
                  {profile.avatar ? (
                    <img
                      src={profile.avatar}
                      alt={name}
                      referrerPolicy="no-referrer"
                      className="size-11 shrink-0 rounded-xl border border-white/10 object-cover"
                    />
                  ) : (
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
                      {getInitials(name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {name}
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {email}
                    </p>
                  </div>
                </div>

                {/* Settings link */}
                <div className="px-3 pb-3">
                  <Link
                    href="/home/links"
                    onClick={() => setIsProfileOpen(false)}
                    className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-white/[0.045]"
                  >
                    <Settings2
                      size={17}
                      className="text-slate-400 transition group-hover:text-blue-300"
                    />

                    <span className="flex-1 text-xs font-medium text-slate-300">
                      Settings & links
                    </span>

                    <ArrowUpRight
                      size={15}
                      className="text-slate-600 transition group-hover:text-blue-300"
                    />
                  </Link>
                </div>

                {/* Developer information */}
                <div className="border-t border-white/[0.06] bg-[#070D18]/70 px-5 py-4">
                  <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    About the developer
                  </p>

                  <div className="flex items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-400/15 bg-white/[0.04]">
                      <img
                        src="/business-logo.png"
                        alt="VisionCraft logo"
                        className="size-full object-contain p-1.5"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">
                        Solomon Arthur
                      </p>

                      <p className="mt-1 text-[11px] text-slate-400">
                        Application Developer
                      </p>

                      <p className="mt-1 text-[10px] font-medium text-blue-300">
                        VisionCraft
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-[11px] leading-5 text-slate-500">
                    Building thoughtful digital experiences with a focus on
                    quality, simplicity, and useful technology.
                  </p>
                </div>

                {/* Sign out only inside popup */}
                <div className="border-t border-white/[0.06] p-3">
                  <SignOutConfirmation className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-xs font-medium text-slate-400 transition hover:bg-red-500/[0.07] hover:text-red-300">
                    <LogOut size={16} />
                    Sign out
                  </SignOutConfirmation>
                </div>
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}
