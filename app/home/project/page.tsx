import Project from './ProjectPages';
import { redirect } from "next/navigation";
import { getAdminPath } from "@/lib/adminAccess";
import { createSupabaseServerClient } from "@/lib/supabase-server";

export default async function ProjectPage() {
    const supabase = await createSupabaseServerClient();
    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    if (error) {
        throw error;
    }

    if (user) {
        const adminPath = getAdminPath(user.id);
        if (adminPath) {
            redirect(adminPath);
        }
    }

    return <Project />;
}