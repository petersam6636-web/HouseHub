import { getErrorMessage } from "@/lib/projectService";
import { supabase } from "@/lib/supabase-client";
import type { StudentPartTimeJob } from "@/types";

export type ScheduledJobType = "daily" | "part_time";

export type ScheduleProjectJobsResult = {
  assigned_count: number;
  cooldown_active: boolean;
  next_eligible_at: string | null;
  no_jobs?: boolean;
  no_students?: boolean;
  warning?: string;
};

type ScheduleJobRow = {
  id: string;
  level: string;
  semester: string;
};

type ProjectStudentRow = {
  id: string;
};

type ExistingAssignmentRow = {
  student_id: string;
  part_time_job_id: string | null;
  psemester_job_id: string | null;
};

const inFlightSchedules = new Map<
  string,
  Promise<ScheduleProjectJobsResult>
>();

function hashValue(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash;
}

async function runScheduleProjectJobs(
  projectId: string,
  jobType: ScheduledJobType,
  enforceCooldown: boolean
): Promise<ScheduleProjectJobsResult> {
  let project: {
    id: string;
    academic_year: string;
    daily_time: string | null;
    part_time_next_run_at: string | null;
  } | null;

  if (jobType === "daily") {
    const { data, error } = await supabase
      .from("projects")
      .select("id, academic_year, daily_time")
      .eq("id", projectId)
      .maybeSingle();

    if (error) throw error;
    project = data ? { ...data, part_time_next_run_at: null } : null;
  } else {
    const { data, error } = await supabase
      .from("projects")
      .select("id, academic_year, part_time_next_run_at")
      .eq("id", projectId)
      .maybeSingle();

    if (error) throw error;
    project = data ? { ...data, daily_time: null } : null;
  }

  if (!project) throw new Error("The project could not be found.");

  const storedNextEligibleAt =
    jobType === "daily"
      ? project.daily_time
      : project.part_time_next_run_at;
  const nextEligibleTime = storedNextEligibleAt
    ? new Date(storedNextEligibleAt).getTime()
    : null;

  if (
    nextEligibleTime !== null &&
    !Number.isFinite(nextEligibleTime)
  ) {
    throw new Error(
      `The ${jobType === "daily" ? "daily" : "part-time"} scheduling date is invalid.`
    );
  }

  if (
    enforceCooldown &&
    nextEligibleTime !== null &&
    Date.now() < nextEligibleTime
  ) {
    return {
      assigned_count: 0,
      cooldown_active: true,
      next_eligible_at: storedNextEligibleAt,
    };
  }

  const jobsTable =
    jobType === "daily" ? "daily_jobs" : "part_time_jobs";
  const { data: jobData, error: jobsError } = await supabase
    .from(jobsTable)
    .select("id, level, semester")
    .eq("project_id", projectId)
    .order("id", { ascending: true });

  if (jobsError) throw jobsError;

  const jobs = (jobData ?? []) as ScheduleJobRow[];

  const { data: studentData, error: studentsError } = await supabase
    .from("student_details")
    .select("id")
    .eq("project_id", projectId)
    .order("id", { ascending: true });

  if (studentsError) throw studentsError;

  const students = (studentData ?? []) as ProjectStudentRow[];

  if (jobs.length === 0 || students.length === 0) {
    return {
      assigned_count: 0,
      cooldown_active: false,
      next_eligible_at: storedNextEligibleAt,
      no_jobs: jobs.length === 0,
      no_students: students.length === 0,
    };
  }

  const studentIds = students.map((student) => student.id);
  const { data: assignmentData, error: assignmentsError } =
    await supabase
      .from("students_part_time_jobs")
      .select("student_id, part_time_job_id, psemester_job_id")
      .eq("job_type", jobType)
      .in("student_id", studentIds);

  if (assignmentsError) throw assignmentsError;

  const existingAssignments =
    (assignmentData ?? []) as ExistingAssignmentRow[];
  const assignedStudentIds = new Set(
    existingAssignments.map((assignment) => assignment.student_id)
  );
  const jobIds = new Set(jobs.map((job) => job.id));
  const assignmentCounts = new Map(
    jobs.map((job) => [job.id, 0])
  );

  existingAssignments.forEach((assignment) => {
    const assignedJobId =
      jobType === "daily"
        ? assignment.psemester_job_id
        : assignment.part_time_job_id;

    if (assignedJobId && jobIds.has(assignedJobId)) {
      assignmentCounts.set(
        assignedJobId,
        (assignmentCounts.get(assignedJobId) ?? 0) + 1
      );
    }
  });

  const pendingAssignments: Omit<
    StudentPartTimeJob,
    "id" | "created_at"
  >[] = [];

  students
    .filter((student) => !assignedStudentIds.has(student.id))
    .forEach((student) => {
      const offset = hashValue(student.id) % jobs.length;
      let selectedJob = jobs[offset];

      for (let index = 1; index < jobs.length; index += 1) {
        const candidate = jobs[(offset + index) % jobs.length];
        if (
          (assignmentCounts.get(candidate.id) ?? 0) <
          (assignmentCounts.get(selectedJob.id) ?? 0)
        ) {
          selectedJob = candidate;
        }
      }

      pendingAssignments.push({
        student_id: student.id,
        part_time_job_id:
          jobType === "part_time" ? selectedJob.id : null,
        psemester_job_id:
          jobType === "daily" ? selectedJob.id : null,
        level: selectedJob.level,
        semester: selectedJob.semester,
        academic_year: project.academic_year,
        job_type: jobType,
      });

      assignmentCounts.set(
        selectedJob.id,
        (assignmentCounts.get(selectedJob.id) ?? 0) + 1
      );
    });

  if (pendingAssignments.length === 0) {
    return {
      assigned_count: 0,
      cooldown_active: false,
      next_eligible_at: storedNextEligibleAt,
    };
  }

  const { error: insertError } = await supabase
    .from("students_part_time_jobs")
    .insert(pendingAssignments);

  if (insertError) throw insertError;

  let updatedNextEligibleAt = storedNextEligibleAt;

  if (enforceCooldown) {
    const intervalDays = jobType === "daily" ? 31 : 3;
    updatedNextEligibleAt = new Date(
      Date.now() + intervalDays * 24 * 60 * 60 * 1000
    ).toISOString();
    const cooldownUpdate =
      jobType === "daily"
        ? { daily_time: updatedNextEligibleAt }
        : { part_time_next_run_at: updatedNextEligibleAt };

    const { data: updatedProject, error: updateError } = await supabase
      .from("projects")
      .update(cooldownUpdate)
      .eq("id", projectId)
      .select("id")
      .maybeSingle();

    if (updateError || !updatedProject) {
      const reason = updateError
        ? getErrorMessage(updateError, "the project update failed")
        : "the project update returned no row";
      return {
        assigned_count: pendingAssignments.length,
        cooldown_active: false,
        next_eligible_at: storedNextEligibleAt,
        warning: `Jobs were assigned, but the next schedule date could not be saved: ${reason}`,
      };
    }
  }

  return {
    assigned_count: pendingAssignments.length,
    cooldown_active: false,
    next_eligible_at: updatedNextEligibleAt,
  };
}

export function scheduleProjectJobs(
  projectId: string,
  jobType: ScheduledJobType,
  enforceCooldown = true
) {
  const key = `${projectId}:${jobType}`;
  const existingRequest = inFlightSchedules.get(key);
  if (existingRequest) return existingRequest;

  const request = runScheduleProjectJobs(
    projectId,
    jobType,
    enforceCooldown
  );
  inFlightSchedules.set(key, request);

  return request.finally(() => {
    if (inFlightSchedules.get(key) === request) {
      inFlightSchedules.delete(key);
    }
  });
}

export async function syncProjectJobAssignments(projectId: string) {
  const jobTypes: ScheduledJobType[] = ["daily", "part_time"];
  const results = await Promise.allSettled(
    jobTypes.map((jobType) =>
      scheduleProjectJobs(projectId, jobType, false)
    )
  );

  const failures = results.flatMap((result, index) => {
    const label =
      jobTypes[index] === "daily" ? "daily jobs" : "part-time jobs";

    if (result.status === "rejected") {
      return [
        `${label}: ${getErrorMessage(
          result.reason,
          "the scheduling request failed"
        )}`,
      ];
    }

    return [];
  });

  if (failures.length > 0) {
    throw new Error(
      `Automatic job assignment was incomplete. ${failures.join(" ")}`
    );
  }
}
