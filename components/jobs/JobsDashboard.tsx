
"use client";

import { useMemo, useState } from "react";

import Header from "@/components/Header";
import type { ProjectWithRelations } from "@/types";

import JobsHeroSection from "./JobsHeroSection";
import JobNavigations, {
  type JobNavigationTab,
} from "./JobNavigations";
import JobOverviewCards from "./JobOverviewCards";
import JobList from "./JobList";
import JobSchedulePanel from "./JobSchedulePanel";

type JobsDashboardProps = {
  project: ProjectWithRelations;
};

export default function JobsDashboard({
  project,
}: JobsDashboardProps) {
  const [activeTab, setActiveTab] =
    useState<JobNavigationTab>("daily");

  const dailyJobs = project.daily_jobs ?? [];
  const partTimeJobs = project.part_time_jobs ?? [];
  const students = project.students ?? [];

  const assignmentCounts = useMemo(() => {
    const counts: Record<string, number> = {};

    students.forEach((student) => {
      student.part_time_jobs.forEach((assignment) => {
        const jobId = assignment.part_time_job_id;

        if (!jobId) return;

        counts[jobId] = (counts[jobId] ?? 0) + 1;
      });
    });

    return counts;
  }, [students]);

  const assignmentCount = useMemo(
    () =>
      students.reduce(
        (total, student) =>
          total +
          student.part_time_jobs.length +
          student.semester_jobs.length,
        0
      ),
    [students]
  );

  return (
    <>
      <Header />

      <main className="min-h-[calc(100vh-72px)] w-full px-3 py-6 text-white sm:px-5 sm:py-8 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
          <JobsHeroSection project={project} />

          <JobNavigations
            activeTab={activeTab}
            onChange={setActiveTab}
          />

          <JobOverviewCards
            dailyCount={dailyJobs.length}
            partTimeCount={partTimeJobs.length}
            studentCount={students.length}
            assignmentCount={assignmentCount}
            activeTab={activeTab}
          />

          {activeTab === "daily" && (
            <JobList
              jobs={dailyJobs}
              jobType="daily"
              assignmentCounts={assignmentCounts}
            />
          )}

          {activeTab === "part-time" && (
            <JobList
              jobs={partTimeJobs}
              jobType="part-time"
              assignmentCounts={assignmentCounts}
            />
          )}

          {activeTab === "schedule" && (
            <JobSchedulePanel
              students={students}
              dailyJobs={dailyJobs}
              partTimeJobs={partTimeJobs}
            />
          )}

          <footer className="mt-10 border-t border-white/[0.05] py-5">
            <p className="text-center text-[10px] text-slate-600">
              HouseHub · Jobs management
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
