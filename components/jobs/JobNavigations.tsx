
"use client";

import {
  CalendarDays,
  CalendarClock,
  BriefcaseBusiness,
} from "lucide-react";

export type JobNavigationTab =
  | "daily"
  | "part-time"
  | "schedule";

type JobNavigationsProps = {
  activeTab: JobNavigationTab;
  onChange: (tab: JobNavigationTab) => void;
  onCreate: (tab: "daily" | "part-time") => void;
};

const navigationItems = [
  {
    id: "daily",
    label: "Daily jobs",
    icon: CalendarDays,
  },
  {
    id: "part-time",
    label: "Part-time jobs",
    icon: BriefcaseBusiness,
  },
  {
    id: "schedule",
    label: "Schedule jobs",
    icon: CalendarClock,
  },
] as const;

export default function JobNavigations({
  activeTab,
  onChange,
  onCreate,
}: JobNavigationsProps) {
  return (
    <nav
      aria-label="Jobs dashboard navigation"
      className="mx-auto mt-6 grid w-full max-w-xl grid-cols-3 gap-2 sm:gap-3"
    >
      {navigationItems.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              item.id === "schedule"
                ? onChange(item.id)
                : onCreate(item.id)
            }
            aria-current={active ? "page" : undefined}
            className={`group flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-3 text-center outline-none transition duration-200 focus-visible:ring-2 focus-visible:ring-blue-500 ${
              active
                ? "border-blue-400/30 bg-blue-500/[0.12] shadow-[0_8px_30px_rgba(37,99,235,0.08)]"
                : "border-white/[0.07] bg-[#0B1220] hover:border-blue-400/20 hover:bg-[#101B2D]"
            }`}
          >
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition ${
                active
                  ? "border-blue-400/20 bg-blue-500/15 text-blue-300"
                  : "border-white/[0.06] bg-white/[0.03] text-slate-400 group-hover:text-blue-300"
              }`}
            >
              <Icon size={18} />
            </div>

            <div className="min-w-0">
              <p
                className={`text-[10px] font-medium ${
                  active ? "text-white" : "text-slate-200"
                }`}
              >
                {item.label}
              </p>
            </div>
          </button>
        );
      })}
    </nav>
  );
}
