
"use client";

import { useMemo, useState } from "react";
import {
  CalendarClock,
  Search,
  Users,
  BriefcaseBusiness,
  CalendarDays,
} from "lucide-react";

import type {
  DailyJob,
  PartTimeJob,
  StudentDetailsWithRelations,
  StudentPartTimeJob,
  StudentSemesterJob,
} from "@/types";

type JobSchedulePanelProps = {
  students: StudentDetailsWithRelations[];
  dailyJobs: DailyJob[];
  partTimeJobs: PartTimeJob[];
};

type AssignmentRow = {
  id: string;
  studentId: string;
  jobName: string;
  jobType: "daily" | "part_time" | "semester";
  level: string;
  semester: string;
  academicYear: string;
};

function getJobName(
  assignment: StudentPartTimeJob,
  partTimeJobs: PartTimeJob[]
) {
  return (
    partTimeJobs.find(
      (job) => job.id === assignment.part_time_job_id
    )?.job_name ?? "Part-time job"
  );
}

export default function JobSchedulePanel({
  students,
  dailyJobs,
  partTimeJobs,
}: JobSchedulePanelProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const assignments = useMemo(() => {
    const rows: AssignmentRow[] = [];

    students.forEach((student) => {
      student.part_time_jobs.forEach((assignment) => {
        rows.push({
          id: assignment.id,
          studentId: assignment.student_id,
          jobName: getJobName(
            assignment,
            partTimeJobs
          ),
          jobType: assignment.job_type,
          level: assignment.level,
          semester: assignment.semester,
          academicYear: assignment.academic_year,
        });
      });

      student.semester_jobs
        .filter((assignment) => assignment.job_type === "daily")
        .forEach((assignment: StudentSemesterJob) => {
          rows.push({
            id: assignment.id,
            studentId: assignment.student_id,
            jobName:
              dailyJobs.find(
                (job) => job.id === assignment.psemester_job_id
              )?.job_name ?? "Daily job",
            jobType: "daily",
            level: assignment.level,
            semester: assignment.semester,
            academicYear: assignment.academic_year,
          });
        });

      student.semester_jobs
        .filter((assignment) => assignment.job_type !== "daily")
        .forEach((assignment: StudentSemesterJob) => {
          rows.push({
            id: assignment.id,
            studentId: assignment.student_id,
            jobName: "Semester job assignment",
            jobType: "semester",
            level: assignment.level,
            semester: assignment.semester,
            academicYear: assignment.academic_year,
          });
        });
    });

    return rows;
  }, [students, dailyJobs, partTimeJobs]);

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return assignments.filter((assignment) => {
      const matchesSearch =
        !query ||
        assignment.jobName.toLowerCase().includes(query) ||
        assignment.studentId.toLowerCase().includes(query) ||
        assignment.academicYear.toLowerCase().includes(query);

      const matchesType =
        typeFilter === "all" ||
        assignment.jobType === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [assignments, search, typeFilter]);

  return (
    <section className="mt-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Student job assignments
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Review recorded assignments for students in this project.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-xs text-slate-400">
          <Users size={13} />
          {assignments.length} assignments
        </span>
      </div>

      <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#0B1220] p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_190px]">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search job, student ID, or academic year..."
              className="h-11 w-full rounded-xl border border-white/[0.07] bg-[#080E19] pl-10 pr-3 text-xs text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/30"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="h-11 rounded-xl border border-white/[0.07] bg-[#080E19] px-3 text-xs text-slate-300 outline-none focus:border-blue-400/30"
          >
            <option value="all">All assignments</option>
            <option value="daily">Daily jobs</option>
            <option value="part_time">Part-time jobs</option>
            <option value="semester">Semester jobs</option>
          </select>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0B1220]">
        <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1.5fr)_100px_120px] gap-4 border-b border-white/[0.06] bg-white/[0.02] px-5 py-3 sm:grid">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Job
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Student
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Level
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Semester
          </p>
        </div>

        {filteredAssignments.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.03] text-slate-500">
              <CalendarClock size={20} />
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-300">
              No assignments found
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Student job assignments will appear here when available.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {filteredAssignments.map((assignment) => (
              <div
                key={assignment.id}
                className="grid grid-cols-1 gap-3 px-5 py-4 transition hover:bg-white/[0.02] sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1.5fr)_100px_120px] sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/[0.08] text-blue-300">
                    <BriefcaseBusiness size={15} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-200">
                      {assignment.jobName}
                    </p>

                    <p className="mt-1 text-[10px] capitalize text-slate-500">
                      {assignment.jobType.replace("_", " ")}
                    </p>
                  </div>
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-300">
                    Student {assignment.studentId.slice(0, 8)}
                  </p>

                  <p className="mt-1 truncate text-[10px] text-slate-600">
                    {assignment.academicYear}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 sm:hidden">
                    Level
                  </span>
                  <p className="text-xs text-slate-300">
                    {assignment.level}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 sm:hidden">
                    Semester
                  </span>
                  <p className="text-xs text-slate-300">
                    {assignment.semester}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-blue-400/10 bg-blue-500/[0.04] p-3">
        <CalendarDays
          size={14}
          className="mt-0.5 shrink-0 text-blue-300"
        />

        <p className="text-[10px] leading-5 text-slate-500">
          This view displays assignments already recorded in your
          student relationships. It does not create or change
          assignments in the database.
        </p>
      </div>
    </section>
  );
}
