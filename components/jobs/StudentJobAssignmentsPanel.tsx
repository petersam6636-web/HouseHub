"use client";

import {
  BriefcaseBusiness,
  CalendarDays,
  Users,
} from "lucide-react";

import type {
  DailyJob,
  PartTimeJob,
  StudentDetailsWithRelations,
} from "@/types";

type StudentJobAssignmentsPanelProps = {
  students: StudentDetailsWithRelations[];
  dailyJobs: DailyJob[];
  partTimeJobs: PartTimeJob[];
};

export default function StudentJobAssignmentsPanel({
  students,
  dailyJobs,
  partTimeJobs,
}: StudentJobAssignmentsPanelProps) {
  const dailyJobsById = new Map(
    dailyJobs.map((job) => [job.id, job.job_name])
  );
  const partTimeJobsById = new Map(
    partTimeJobs.map((job) => [job.id, job.job_name])
  );

  if (students.length === 0) {
    return (
      <div className="mt-5 flex min-h-48 flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#0B1424] px-6 py-10 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl border border-indigo-400/[0.12] bg-indigo-500/[0.08] text-indigo-300">
          <Users size={19} />
        </div>
        <p className="mt-4 text-sm font-semibold text-slate-200">
          No students in this project yet
        </p>
        <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
          Student job assignments will appear here once students are added.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
      {students.map((student) => {
        const assignments = [
          ...(student.semester_jobs ?? [])
            .filter((assignment) => assignment.job_type === "daily")
            .map((assignment) => ({
              id: assignment.id,
              name:
                dailyJobsById.get(assignment.psemester_job_id ?? "") ??
                "Daily job",
              type: "Daily",
              accent:
                "border-blue-400/[0.12] bg-blue-500/[0.08] text-blue-300",
            })),
          ...(student.part_time_jobs ?? [])
            .filter((assignment) => assignment.job_type === "part_time")
            .map((assignment) => ({
              id: assignment.id,
              name:
                partTimeJobsById.get(assignment.part_time_job_id ?? "") ??
                "Part-time job",
              type: "Part-time",
              accent:
                "border-cyan-400/[0.12] bg-cyan-500/[0.08] text-cyan-300",
            })),
        ];

        return (
          <article
            key={student.id}
            className="min-w-0 rounded-2xl border border-white/[0.07] bg-[#0B1424] p-4 transition-colors hover:border-blue-400/[0.16] sm:p-5"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/[0.12] bg-indigo-500/[0.08] text-sm font-semibold text-indigo-300">
                {(student.full_name || "?")
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part.charAt(0).toUpperCase())
                  .join("")}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-slate-100">
                  {student.full_name || "Unnamed student"}
                </h3>
                <p className="mt-1 truncate text-xs text-slate-500">
                  {student.index_number || "No index number"}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5 text-[10px] font-medium text-slate-400">
                <BriefcaseBusiness size={12} />
                {assignments.length}
              </span>
            </div>

            <div className="mt-4 border-t border-white/[0.06] pt-3">
              {assignments.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {assignments.map((assignment) => (
                    <span
                      key={assignment.id}
                      className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-medium ${assignment.accent}`}
                      title={`${assignment.type}: ${assignment.name}`}
                    >
                      {assignment.type === "Daily" ? (
                        <CalendarDays size={12} className="shrink-0" />
                      ) : (
                        <BriefcaseBusiness size={12} className="shrink-0" />
                      )}
                      <span className="truncate">
                        {assignment.name}
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No job assignments yet
                </p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
