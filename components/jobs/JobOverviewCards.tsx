
"use client";

import {
  CalendarDays,
  BriefcaseBusiness,
  Users,
  ClipboardCheck,
} from "lucide-react";

type JobOverviewCardsProps = {
  dailyCount: number;
  partTimeCount: number;
  studentCount: number;
  assignmentCount: number;
  activeTab: "daily" | "part-time" | "schedule";
};

export default function JobOverviewCards({
  dailyCount,
  partTimeCount,
  studentCount,
  assignmentCount,
  activeTab,
}: JobOverviewCardsProps) {
  const cards = [
    {
      title: "Daily jobs",
      value: dailyCount,
      description: "Available daily duties",
      icon: CalendarDays,
    },
    {
      title: "Part-time jobs",
      value: partTimeCount,
      description: "Available opportunities",
      icon: BriefcaseBusiness,
    },
    {
      title: "Students",
      value: studentCount,
      description: "Students in this project",
      icon: Users,
    },
    {
      title: "Assignments",
      value: assignmentCount,
      description: "Recorded job assignments",
      icon: ClipboardCheck,
    },
  ];

  const heading =
    activeTab === "daily"
      ? "Daily job overview"
      : activeTab === "part-time"
        ? "Part-time job overview"
        : "Student assignment overview";

  return (
    <section className="mt-7">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-white">
          {heading}
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          A quick view of your project&apos;s job activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.title}
              className="group rounded-2xl border border-white/[0.07] bg-[#0B1220] p-5 transition duration-200 hover:border-blue-400/20 hover:bg-[#0E1829]"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/[0.08] text-blue-300">
                  <Icon size={18} />
                </div>

                <span className="text-[10px] font-medium uppercase tracking-wider text-slate-600">
                  Overview
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold tracking-tight text-white">
                {card.value}
              </p>

              <p className="mt-2 text-xs font-semibold text-slate-300">
                {card.title}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {card.description}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
