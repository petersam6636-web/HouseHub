import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase-server";

type AdminPageProps = {
  searchParams: Promise<{
    id?: string | string[];
  }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const { id } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user || typeof id !== "string" || id !== user.id) {
    redirect("/home");
  }

  const { data: admin, error: adminError } = await supabase
    .from("Admins")
    .select("admin_id")
    .eq("admin_id", id)
    .maybeSingle();

  if (adminError) {
    throw new Error(`Unable to verify admin access: ${adminError.message}`);
  }

  if (admin?.admin_id !== id) {
    redirect("/home");
  }

  return (
    <main className="min-h-dvh p-8">
      <h1 className="text-2xl font-semibold">Admin</h1>
    </main>
  );
}
