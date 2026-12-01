import type { ProjectWithRelations } from "@/types";
import { supabase } from "@/lib/supabase-client";
export { getErrorMessage } from "@/lib/errorMessage";

const projectRelations = `
  id,
  title,
  school_name,
  location,
  logo_image,
  daily_time,
  part_time,
  part_time_next_run_at,
  daily_next_ran_at,
  start_date,
  link,
  academic_year,
  user_id,
  created_at,
  students:student_details(
    *,
    amounts(*),
    transactions(*),
    products(*),
    fees:student_fees(*),
    messages:student_messages(*),
    feedback:student_feedback(*),
    semester_jobs:student_semester_jobs(*),
    part_time_jobs:students_part_time_jobs(*)
  ),
  daily_jobs(*),
  part_time_jobs(*)
`;

async function getProjectOwnerIds(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from("link_user")
    .select("link_user_id")
    .eq("user_id", userId)
    .eq("block", false);

  if (error) throw error;

  return [
    ...new Set([
      userId,
      ...(data ?? [])
        .map((link) => link.link_user_id)
        .filter((linkedUserId) => Boolean(linkedUserId)),
    ]),
  ];
}

export async function fetchProjectsForUser(
  userId: string
): Promise<ProjectWithRelations[]> {
  const projectOwnerIds = await getProjectOwnerIds(userId);
  const { data, error } = await supabase
    .from("projects")
    .select(projectRelations)
    .in("user_id", projectOwnerIds)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []) as ProjectWithRelations[];
}

export async function fetchProjectForUser(
  userId: string,
  projectId: string
): Promise<ProjectWithRelations | null> {
  const projectOwnerIds = await getProjectOwnerIds(userId);
  const { data, error } = await supabase
    .from("projects")
    .select(projectRelations)
    .in("user_id", projectOwnerIds)
    .eq("id", projectId)
    .maybeSingle();

  if (error) throw error;

  return data as ProjectWithRelations | null;
}
