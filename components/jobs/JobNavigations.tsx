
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
};

const navigationItems = [
  {
    id: "daily",
    label: "Daily jobs",
    description: "Daily duties",
    icon: CalendarDays,
  },
  {
    id: "part-time",
    label: "Part-time jobs",
    description: "Work opportunities",
    icon: BriefcaseBusiness,
  },
  {
    id: "schedule",
    label: "Schedule jobs",
    description: "Student assignments",
    icon: CalendarClock,
  },
] as const;

export default function JobNavigations({
  activeTab,
  onChange,
}: JobNavigationsProps) {
  return (
    <nav
      aria-label="Jobs dashboard navigation"
      className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {navigationItems.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-current={active ? "page" : undefined}
            className={`group flex min-h-[84px] items-center gap-4 rounded-2xl border p-4 text-left transition duration-200 ${
              active
                ? "border-blue-400/30 bg-blue-500/[0.12] shadow-[0_8px_30px_rgba(37,99,235,0.08)]"
                : "border-white/[0.07] bg-[#0B1220] hover:border-blue-400/20 hover:bg-[#101B2D]"
            }`}
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition ${
                active
                  ? "border-blue-400/20 bg-blue-500/15 text-blue-300"
                  : "border-white/[0.06] bg-white/[0.03] text-slate-400 group-hover:text-blue-300"
              }`}
            >
              <Icon size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className={`text-sm font-semibold ${
                  active ? "text-white" : "text-slate-200"
                }`}
              >
                {item.label}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {item.description}
              </p>
            </div>

            <span
              className={`h-2 w-2 shrink-0 rounded-full transition ${
                active
                  ? "bg-blue-400 shadow-[0_0_12px_rgba(96,165,250,0.7)]"
                  : "bg-slate-700"
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
