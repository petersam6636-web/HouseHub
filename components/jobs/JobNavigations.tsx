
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
    accent: "blue",
    inactiveLabelClass: "group-hover:text-blue-300",
  },
  {
    id: "part-time",
    label: "Part-time jobs",
    icon: BriefcaseBusiness,
    accent: "cyan",
    inactiveLabelClass: "group-hover:text-cyan-300",
  },
  {
    id: "schedule",
    label: "Schedule jobs",
    icon: CalendarClock,
    accent: "indigo",
    inactiveLabelClass: "group-hover:text-indigo-300",
  },
] as const;

const accentClasses = {
  blue: "border-blue-400/[0.12] bg-blue-500/[0.08] text-blue-400 transition-colors group-hover:bg-blue-500/[0.14] group-hover:text-blue-300",
  cyan: "border-cyan-400/[0.12] bg-cyan-500/[0.08] text-cyan-300 transition-colors group-hover:bg-cyan-500/[0.14] group-hover:text-cyan-300",
  indigo:
    "border-indigo-400/[0.12] bg-indigo-500/[0.08] text-indigo-300 transition-colors group-hover:bg-indigo-500/[0.14] group-hover:text-indigo-300",
} as const;

export default function JobNavigations({
  activeTab,
  onChange,
  onCreate,
}: JobNavigationsProps) {
  return (
    <nav
      aria-label="Jobs dashboard navigation"
      className="mx-auto mt-6 grid w-full max-w-xl grid-cols-3 gap-3"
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
            aria-pressed={active}
            className={`group flex min-w-0 flex-col items-center gap-2 rounded-2xl py-3 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 ${
              active ? "text-blue-300" : "text-slate-400"
            }`}
          >
            <div
              className={`relative flex h-12 w-12 items-center justify-center rounded-2xl border transition-colors ${accentClasses[item.accent]} ${
                active ? "ring-2 ring-inset ring-blue-400/50" : ""
              }`}
            >
              <Icon size={20} />
            </div>

            <span
              className={`text-[10px] font-medium ${
                active
                  ? "text-blue-300"
                  : `text-slate-400 ${item.inactiveLabelClass}`
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
