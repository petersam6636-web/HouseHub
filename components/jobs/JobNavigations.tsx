"use client";

import { useEffect, useRef, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  MoreHorizontal,
  Users,
} from "lucide-react";

export type JobNavigationTab = "daily" | "part-time" | "students";

type JobNavigationsProps = {
  activeTab: JobNavigationTab;
  onChange: (tab: JobNavigationTab) => void;
};

const navigationItems = [
  {
    id: "daily",
    label: "Daily jobs",
    icon: CalendarDays,
    accent: "blue",
  },
  {
    id: "part-time",
    label: "Part-time jobs",
    icon: BriefcaseBusiness,
    accent: "cyan",
  },
  {
    id: "students",
    label: "Student jobs",
    icon: Users,
    accent: "indigo",
  },
] as const;

const accentClasses = {
  blue: "text-blue-300",
  cyan: "text-cyan-300",
  indigo: "text-indigo-300",
} as const;

export default function JobNavigations({
  activeTab,
  onChange,
}: JobNavigationsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const activeItem = navigationItems.find(
    (item) => item.id === activeTab
  )!;

  return (
    <div ref={menuRef} className="relative z-30">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((open) => !open)}
        className={`group flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-[#0B1424] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-blue-400/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
          isOpen ? "border-blue-400/25 text-white" : ""
        }`}
      >
        <span className="flex size-9 items-center justify-center rounded-xl border border-blue-400/[0.12] bg-blue-500/[0.08] text-blue-400 transition-colors group-hover:bg-blue-500/[0.14]">
          <MoreHorizontal size={19} />
        </span>
        <span>Filter</span>
        {activeItem && (
          <span
            className={`hidden sm:inline ${accentClasses[activeItem.accent]}`}
          >
            {activeItem.label}
          </span>
        )}
        <ChevronDown
          className={`size-3.5 text-slate-500 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        role="menu"
        aria-label="Filter job dashboard"
        className={`absolute right-0 top-full mt-2 w-52 origin-top-right rounded-2xl border border-slate-700/80 bg-[#0B1220] p-2 shadow-2xl shadow-black/40 transition-all duration-200 ${
          isOpen
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-2 scale-95 opacity-0"
        }`}
      >
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              role="menuitemradio"
              aria-checked={active}
              onClick={() => {
                onChange(item.id);
                setIsOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition hover:bg-white/[0.06] hover:text-white ${
                active ? "bg-blue-500/[0.08] text-white" : "text-slate-300"
              }`}
            >
              <Icon
                className={`size-4 ${accentClasses[item.accent]}`}
              />
              <span className="flex-1">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
