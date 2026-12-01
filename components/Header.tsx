
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  House,
  Wallet,
  ClipboardCheck,
  MessageCircle,
  LogOut,
  X,
  UserRound,
  Settings,
} from "lucide-react";

import AuthEntryButton from "@/components/AuthEntryButton";
import SignOutConfirmation from "@/components/SignOutConfirmation";
import { getAccountProfile, type AccountProfile } from "@/lib/accountProfile";
import { supabase } from "@/lib/supabase-client";
import useApp from "@/lib/useApp";

type HeaderAuthState = {
  isResolved: boolean;
  user: AccountProfile | null;
};

const navigation = [
  {
    name: "Home",
    path: "/home",
    icon: House,
  },
  {
    name: "Amount",
    path: "/home/amount",
    icon: Wallet,
  },
  {
    name: "Duties",
    path: "/home/duties",
    icon: ClipboardCheck,
  },
  {
    name: "Chat",
    path: "/home/chat",
    icon: MessageCircle,
  },
  {
    name: "Settings",
    path: "/home/settings",
    icon: Settings,
  },
];

export default function Header() {
  const { setAuthenticatedId } = useApp();
  const [authState, setAuthState] = useState<HeaderAuthState>({
    isResolved: false,
    user: null,
  });
  const [accountOpen, setAccountOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState("");
  const [mobilePopup, setMobilePopup] = useState<string | null>(null);

  const popupTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear the popup timer.
  function clearPopupTimer() {
    if (popupTimer.current) {
      clearTimeout(popupTimer.current);
      popupTimer.current = null;
    }
  }

  // Show the mobile navigation popup.
  function showMobilePopup(name: string) {
    clearPopupTimer();
    setMobilePopup(name);
  }

  // Hide the popup after one second.
  function schedulePopupClose() {
    clearPopupTimer();

    popupTimer.current = setTimeout(() => {
      setMobilePopup(null);
      popupTimer.current = null;
    }, 1000);
  }

  // Close popup when component unmounts.
  useEffect(() => {
    return () => {
      clearPopupTimer();
    };
  }, []);

  // Track browser navigation.
  useEffect(() => {
    setCurrentPath(window.location.pathname);

    function handleRouteChange() {
      setCurrentPath(window.location.pathname);
      setAccountOpen(false);
      setMobilePopup(null);
    }

    window.addEventListener("popstate", handleRouteChange);

    return () => {
      window.removeEventListener("popstate", handleRouteChange);
    };
  }, []);

  useEffect(() => {
    if (!accountOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setAccountOpen(false);
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [accountOpen]);

  // Subscribe once and use the initial session event to set the header state.
  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      const user = session?.user ?? null;
      setAuthenticatedId(user?.id ?? null);
      setAuthState({
        isResolved: true,
        user: user ? getAccountProfile(user) : null,
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [setAuthenticatedId]);

  const authResolved = authState.isResolved;
  const currentLoginUser = authState.user;
  const showAuthenticatedNavigation =
    authResolved && currentLoginUser !== null;
  const showGetStarted =
    authResolved && currentLoginUser === null;

  const initials =
    currentLoginUser?.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "U";

  function isActive(path: string) {
    if (path === "/home") {
      return (
        currentPath === "/home" ||
        currentPath === "/home/create" ||
        currentPath === "/home/project" ||
        /^\/home\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          currentPath
        )
      );
    }

    return (
      currentPath === path ||
      currentPath.startsWith(`${path}/`)
    );
  }

  return (
    <>
    <header className="sticky top-0 z-50 h-[72px] w-full border-b border-white/[0.06] bg-[#05070D]/95 shadow-[0_8px_35px_rgba(0,0,0,0.45)] backdrop-blur-xl">
      <div className="h-full w-full px-2 sm:px-4 lg:px-8">
        <div className="mx-auto h-full w-full max-w-6xl">
          {/* Same header height on every device */}
          <div className="flex h-full items-center justify-between gap-1.5 sm:gap-3 md:gap-5">
            {/* LEFT: HouseHub brand */}
            <Link
              href="/home"
              onClick={() => {
                setCurrentPath("/home");
                setMobilePopup(null);
                clearPopupTimer();
              }}
              className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2.5"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-blue-400/20 bg-[#05070D] shadow-[0_4px_16px_rgba(37,99,235,0.3)] transition-transform duration-300 hover:scale-105 sm:h-10 sm:w-10 sm:rounded-xl">
                <Image
                  src="/househub_logo.png"
                  alt=""
                  width={40}
                  height={40}
                  className="h-full w-full object-contain"
                />
              </div>

              <span className="whitespace-nowrap text-[15px] font-bold tracking-tight text-white sm:text-lg md:text-xl">
                House<span className="text-blue-400">Hub</span>
              </span>
            </Link>

            {/* MOBILE: Icons only below sm */}
            {showAuthenticatedNavigation ? (
            <nav className="flex shrink-0 items-center gap-0.5 sm:hidden">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                const popupOpen = mobilePopup === item.name;

                return (
                  <div
                    key={item.name}
                    className="relative"
                    onMouseEnter={() => showMobilePopup(item.name)}
                    onMouseLeave={schedulePopupClose}
                  >
                    <Link
                      href={item.path}
                      aria-label={item.name}
                      aria-expanded={popupOpen}
                      onClick={() => {
                        setCurrentPath(item.path);
                        showMobilePopup(item.name);
                        schedulePopupClose();
                      }}
                      className={`group relative flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200 active:scale-90 ${
                        active
                          ? "bg-blue-500/15 text-blue-400"
                          : "text-slate-500 hover:bg-white/[0.05] hover:text-slate-200"
                      }`}
                    >
                      <Icon
                        size={19}
                        strokeWidth={active ? 2.5 : 2}
                        className={`transition-transform duration-200 ${
                          active
                            ? "scale-110"
                            : "group-hover:scale-110"
                        }`}
                      />

                      {active && (
                        <span className="absolute bottom-1 h-1 w-1 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                      )}
                    </Link>

                    {/* Compact icon + name popup */}
                    <div
                      className={`pointer-events-none absolute right-0 top-[calc(100%+8px)] z-[60] w-32 origin-top-right transition-all duration-150 ${
                        popupOpen
                          ? "visible translate-y-0 scale-100 opacity-100"
                          : "invisible -translate-y-1 scale-95 opacity-0"
                      }`}
                    >
                      <div className="relative flex items-center gap-2.5 rounded-xl border border-blue-500/20 bg-[#101827] px-3 py-2.5 shadow-[0_12px_35px_rgba(0,0,0,0.55)]">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-400">
                          <Icon size={16} strokeWidth={2.3} />
                        </div>

                        <span className="truncate text-xs font-semibold text-slate-100">
                          {item.name}
                        </span>

                        {/* Popup arrow */}
                        <span className="absolute -top-1 right-3 h-2 w-2 rotate-45 border-l border-t border-blue-500/20 bg-[#101827]" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </nav>
            ) : showGetStarted ? (
              <AuthEntryButton
                ariaLabel="Get started with HouseHub"
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3 text-[11px] font-semibold text-white transition hover:bg-blue-500 sm:hidden"
              >
                Get started
                <ArrowRight size={13} />
              </AuthEntryButton>
            ) : (
              <div
                aria-hidden="true"
                className="h-9 w-[100px] shrink-0 sm:hidden"
              />
            )}

            {/* sm to md: Text-only navigation */}
            {showAuthenticatedNavigation ? (
            <nav className="hidden shrink-0 items-center gap-0.5 sm:flex md:hidden">
              {navigation.map((item) => {
                const active = isActive(item.path);

                return (
                  <Link
                    key={item.name}
                    href={item.path}
                    onClick={() => {
                      setCurrentPath(item.path);
                      setMobilePopup(null);
                      clearPopupTimer();
                    }}
                    className={`cursor-pointer whitespace-nowrap rounded-lg px-2 py-2 text-[11px] font-semibold transition-colors duration-200 sm:px-2.5 sm:text-xs ${
                      active
                        ? "bg-blue-600/15 text-blue-400"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            ) : showGetStarted ? (
              <AuthEntryButton
                ariaLabel="Get started with HouseHub"
                className="hidden min-h-10 shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-500 sm:inline-flex md:hidden"
              >
                Get started
                <ArrowRight size={14} />
              </AuthEntryButton>
            ) : (
              <div
                aria-hidden="true"
                className="hidden h-10 w-[120px] shrink-0 sm:block md:hidden"
              />
            )}

            {/* md and above: Full desktop navigation */}
            {showAuthenticatedNavigation && (
            <nav className="hidden items-center gap-1 rounded-2xl border border-white/[0.06] bg-[#0B1220] p-1 md:flex">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);

                return (
                  <Link
                    key={item.name}
                    href={item.path}
                    onClick={() => {
                      setCurrentPath(item.path);
                      setMobilePopup(null);
                      clearPopupTimer();
                    }}
                    className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-all duration-200 lg:gap-2 lg:px-4 lg:py-2.5 lg:text-sm ${
                      active
                        ? "bg-blue-600/15 text-blue-400"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    <Icon size={16} strokeWidth={2} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
            )}

            {/* Keep the primary action on desktop; account access is fixed to the viewport corner. */}
            <div className="hidden shrink-0 md:block">
              {showGetStarted ? (
                <AuthEntryButton
                  ariaLabel="Get started with HouseHub"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_25px_rgba(37,99,235,0.22)] transition hover:bg-blue-500"
                >
                  Get started
                  <ArrowRight size={15} />
                </AuthEntryButton>
              ) : (
                null
              )}
            </div>
          </div>
        </div>
      </div>
    </header>

    {showAuthenticatedNavigation &&
      typeof document !== "undefined" &&
      createPortal(
        <>
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            aria-label="Open account menu"
            aria-expanded={accountOpen}
            className="fixed bottom-5 right-5 z-[1050] flex size-14 items-center justify-center overflow-hidden rounded-2xl border border-blue-300/25 bg-[#101827] text-sm font-bold text-blue-200 shadow-[0_12px_35px_rgba(0,0,0,0.55)] ring-1 ring-white/[0.06] transition hover:-translate-y-0.5 hover:border-blue-300/45 hover:bg-[#152238] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 sm:bottom-7 sm:right-7"
          >
            {currentLoginUser?.avatar ? (
              <img
                src={currentLoginUser.avatar}
                alt=""
                referrerPolicy="no-referrer"
                className="size-full object-cover"
              />
            ) : (
              initials || <UserRound size={20} />
            )}
          </button>

          {accountOpen && (
            <div
              className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  setAccountOpen(false);
                }
              }}
            >
              <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="account-menu-title"
                className="w-full max-w-sm overflow-hidden rounded-3xl border border-white/[0.09] bg-[#0B1424] text-white shadow-[0_28px_100px_rgba(0,0,0,0.7)]"
              >
                <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-300">
                    <UserRound size={14} />
                    <h2 id="account-menu-title">Your account</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAccountOpen(false)}
                    aria-label="Close account menu"
                    className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2 text-slate-400 transition hover:text-white"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="flex items-center gap-4 p-5">
                  {currentLoginUser?.avatar ? (
                    <img
                      src={currentLoginUser.avatar}
                      alt={`${currentLoginUser.name} profile`}
                      referrerPolicy="no-referrer"
                      className="size-14 shrink-0 rounded-2xl border border-white/[0.08] object-cover"
                    />
                  ) : (
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/[0.09] text-sm font-bold text-blue-200">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {currentLoginUser?.name}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-400">
                      {currentLoginUser?.email || "HouseHub account"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-white/[0.07] p-4">
                  <Link
                    href="/home/settings"
                    onClick={() => setAccountOpen(false)}
                    className="flex min-h-11 items-center justify-between rounded-xl border border-blue-400/15 bg-blue-500/[0.07] px-3.5 text-sm font-medium text-blue-100 transition hover:border-blue-400/25 hover:bg-blue-500/[0.12]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Settings size={16} />
                      Settings
                    </span>
                    <ArrowRight size={15} className="text-blue-300" />
                  </Link>
                  <SignOutConfirmation className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3.5 text-sm font-medium text-slate-300 transition hover:bg-red-500/[0.08] hover:text-red-300">
                    <LogOut size={16} />
                    Sign out
                  </SignOutConfirmation>
                </div>
              </section>
            </div>
          )}
        </>,
        document.body
      )}
    </>
  );
}
