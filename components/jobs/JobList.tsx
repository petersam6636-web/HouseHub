
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Clock3,
  CalendarDays,
  Users,
  ChevronDown,
  BriefcaseBusiness,
} from "lucide-react";

import type {
  DailyJob,
  PartTimeJob,
} from "@/types";

type JobListProps = {
  jobs: (DailyJob | PartTimeJob)[];
  jobType: "daily" | "part-time";
  assignmentCounts: Record<string, number>;
};

function formatTime(value: string | null) {
  if (!value) return "Not set";

  const date = new Date(`2000-01-01T${value}`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function JobList({
  jobs,
  jobType,
  assignmentCounts,
}: JobListProps) {
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [expandedJob, setExpandedJob] = useState<string | null>(
    null
  );

  const levels = useMemo(
    () =>
      Array.from(new Set(jobs.map((job) => job.level))).sort(
        (a, b) => a.localeCompare(b, undefined, { numeric: true })
      ),
    [jobs]
  );

  const semesters = useMemo(
    () =>
      Array.from(
        new Set(jobs.map((job) => job.semester))
      ).sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true })
      ),
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesSearch =
        !query ||
        job.job_name.toLowerCase().includes(query) ||
        (job.description ?? "").toLowerCase().includes(query);

      const matchesLevel =
        levelFilter === "all" ||
        String(job.level) === levelFilter;

      const matchesSemester =
        semesterFilter === "all" ||
        String(job.semester) === semesterFilter;

      return (
        matchesSearch &&
        matchesLevel &&
        matchesSemester
      );
    });
  }, [jobs, search, levelFilter, semesterFilter]);

  const title =
    jobType === "daily" ? "Daily jobs" : "Part-time jobs";

  return (
    <section className="mt-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">
            {title}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Browse and review jobs available in this project.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-xs text-slate-400">
          <BriefcaseBusiness size={13} />
          {filteredJobs.length} jobs
        </span>
      </div>

      <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#0B1220] p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_150px_150px]">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search jobs..."
              className="h-11 w-full rounded-xl border border-white/[0.07] bg-[#080E19] pl-10 pr-3 text-xs text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/30"
            />
          </div>

          <select
            value={levelFilter}
            onChange={(event) =>
              setLevelFilter(event.target.value)
            }
            className="h-11 rounded-xl border border-white/[0.07] bg-[#080E19] px-3 text-xs text-slate-300 outline-none focus:border-blue-400/30"
          >
            <option value="all">All levels</option>

            {levels.map((level) => (
              <option key={level} value={String(level)}>
                Level {level}
              </option>
            ))}
          </select>

          <select
            value={semesterFilter}
            onChange={(event) =>
              setSemesterFilter(event.target.value)
            }
            className="h-11 rounded-xl border border-white/[0.07] bg-[#080E19] px-3 text-xs text-slate-300 outline-none focus:border-blue-400/30"
          >
            <option value="all">All semesters</option>

            {semesters.map((semester) => (
              <option
                key={semester}
                value={String(semester)}
              >
                Semester {semester}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] bg-[#0B1220] px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.03] text-slate-500">
            <SlidersHorizontal size={20} />
          </div>

          <p className="mt-4 text-sm font-semibold text-slate-300">
            No jobs found
          </p>

          <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
            Try changing your search or filters to see other jobs.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setLevelFilter("all");
              setSemesterFilter("all");
            }}
            className="mt-4 rounded-xl border border-blue-400/20 bg-blue-500/10 px-4 py-2.5 text-xs font-semibold text-blue-300 transition hover:bg-blue-500/15"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filteredJobs.map((job) => {
            const expanded = expandedJob === job.id;
            const assignedCount =
              assignmentCounts[job.id] ?? 0;

            return (
              <article
                key={job.id}
                className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0B1220] transition hover:border-blue-400/20"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedJob(expanded ? null : job.id)
                  }
                  aria-expanded={expanded}
                  className="w-full p-5 text-left"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/[0.08] text-blue-300">
                      <BriefcaseBusiness size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-slate-100">
                        {job.job_name}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                        {job.description ||
                          "No description has been added."}
                      </p>
                    </div>

                    <ChevronDown
                      size={17}
                      className={`shrink-0 text-slate-500 transition ${
                        expanded ? "rotate-180" : ""
                      }`}
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5 text-[10px] font-medium text-slate-400">
                      Level {job.level}
                    </span>

                    <span className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5 text-[10px] font-medium text-slate-400">
                      Semester {job.semester}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/10 bg-blue-500/[0.07] px-2.5 py-1.5 text-[10px] font-medium text-blue-300">
                      <Users size={12} />
                      {assignedCount} assigned
                    </span>
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-white/[0.06] bg-[#080E19]/70 px-5 py-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                        <div className="flex items-center gap-2 text-slate-500">
                          <Clock3 size={14} />
                          <span className="text-[10px] font-medium uppercase tracking-wider">
                            Working hours
                          </span>
                        </div>

                        <p className="mt-2 text-xs font-medium text-slate-200">
                          {formatTime(job.start_time)} –{" "}
                          {formatTime(job.end_time)}
                        </p>
                      </div>

                      {"job_day" in job && (
                        <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                          <div className="flex items-center gap-2 text-slate-500">
                            <CalendarDays size={14} />
                            <span className="text-[10px] font-medium uppercase tracking-wider">
                              Scheduled day
                            </span>
                          </div>

                          <p className="mt-2 text-xs font-medium capitalize text-slate-200">
                            {job.job_day || "Not set"}
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="mt-3 text-[10px] text-slate-600">
                      Job ID: {job.id}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
