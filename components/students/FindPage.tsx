"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  LoaderCircle,
  Search,
  ShieldCheck,
} from "lucide-react";

import PasswordVisibilityToggle from "@/components/PasswordVisibilityToggle";
import { getErrorMessage } from "@/lib/errorMessage";
import { supabase } from "@/lib/supabase-client";

type FoundStudent = {
  id: string;
  full_name: string;
  index_number: string | null;
  profile_image: string | null;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function FindPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = searchParams.get("id") ?? searchParams.get("projectId");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [fullName, setFullName] = useState("");
  const [emergencyNumber, setEmergencyNumber] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [foundStudent, setFoundStudent] = useState<FoundStudent | null>(null);

  useEffect(() => {
    let active = true;

    async function checkAuthentication() {
      if (!projectId || !uuidPattern.test(projectId)) {
        setErrorMessage("This project link is invalid or unavailable.");
        setIsCheckingAuth(false);
        return;
      }

      try {
        const { data, error } = await supabase.auth.getUser();
        if (error && error.name !== "AuthSessionMissingError") throw error;
        if (!active) return;

        if (!data.user) {
          const nextPath = `/home/Find?id=${encodeURIComponent(projectId)}`;
          router.replace(`/home/auth?next=${encodeURIComponent(nextPath)}`);
          return;
        }

        setIsAuthenticated(true);
      } catch (error) {
        if (!active) return;
        console.error("Unable to verify sign-in for student results.", error);
        setErrorMessage(
          getErrorMessage(error, "Unable to verify your sign-in.")
        );
      } finally {
        if (active) setIsCheckingAuth(false);
      }
    }

    void checkAuthentication();

    return () => {
      active = false;
    };
  }, [projectId, router]);

  async function handleFindStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setFoundStudent(null);

    if (!projectId || !uuidPattern.test(projectId)) {
      setErrorMessage("This project link is invalid or unavailable.");
      return;
    }

    if (!fullName.trim() || !emergencyNumber.trim() || !password) {
      setErrorMessage("Enter your name, emergency number, and student password.");
      return;
    }

    setIsSearching(true);
    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError && authError.name !== "AuthSessionMissingError") {
        throw authError;
      }

      if (!authData.user) {
        const nextPath = `/home/Find?id=${encodeURIComponent(projectId)}`;
        router.replace(`/home/auth?next=${encodeURIComponent(nextPath)}`);
        return;
      }

      const { data, error } = await supabase
        .from("student_details")
        .select("id, full_name, index_number, profile_image")
        .eq("project_id", projectId)
        .eq("full_name", fullName.trim())
        .eq("emergency_number", emergencyNumber.trim())
        .eq("password", password)
        .limit(2);

      if (error) throw error;

      if (!data?.length) {
        setErrorMessage(
          "We could not find a student matching those details in this project."
        );
        return;
      }

      if (data.length > 1) {
        setErrorMessage(
          "More than one student matches those details. Please contact the housemaster."
        );
        return;
      }

      setFoundStudent(data[0] as FoundStudent);
      setPassword("");
      setIsPasswordVisible(false);
    } catch (error) {
      console.error("Unable to find student results.", error);
      setErrorMessage(
        getErrorMessage(error, "Unable to search this project's students.")
      );
    } finally {
      setIsSearching(false);
    }
  }

  async function openStudentResults() {
    if (!projectId || !foundStudent) return;

    try {
      const { data, error } = await supabase.auth.getUser();
      if (error && error.name !== "AuthSessionMissingError") throw error;

      if (!data.user) {
        const nextPath = `/home/Find?id=${encodeURIComponent(projectId)}`;
        router.replace(`/home/auth?next=${encodeURIComponent(nextPath)}`);
        return;
      }

      const access = {
        userId: data.user.id,
        projectId,
        studentId: foundStudent.id,
        createdAt: Date.now(),
      };
      sessionStorage.setItem(
        `househub:shared-student:${projectId}:${foundStudent.id}`,
        JSON.stringify(access)
      );
      router.push(
        `/home/shared-student?projectId=${encodeURIComponent(
          projectId
        )}&studentId=${encodeURIComponent(foundStudent.id)}`
      );
    } catch (error) {
      console.error("Unable to open the student results page.", error);
      setErrorMessage(
        getErrorMessage(error, "Unable to open the student results page.")
      );
    }
  }

  if (isCheckingAuth) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#05070D] px-4 text-sm text-slate-400">
        <LoaderCircle size={18} className="mr-2 animate-spin text-blue-300" />
        Checking your sign-in...
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#05070D] px-4 text-white">
        <section className="w-full max-w-md rounded-[28px] border border-white/[0.08] bg-[#0B1424] p-6 text-center">
          <ShieldCheck className="mx-auto text-blue-300" size={24} />
          <h1 className="mt-4 text-lg font-semibold">Sign-in required</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Sign in to continue to the student results search.
          </p>
          <Link
            href="/home/auth"
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Continue to sign in
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#05070D] px-4 py-4 text-white">
      <div className="mx-auto w-full max-w-6xl">
        <section className="mx-auto w-full max-w-md rounded-[26px] border border-blue-400/[0.12] bg-gradient-to-br from-[#11203A] via-[#0B1424] to-[#080D18] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28)] sm:p-6">
          <Link
            href="/home/settings"
            className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 text-xs font-medium text-slate-300 transition hover:border-blue-400/25 hover:bg-white/[0.06] hover:text-white"
          >
            <ArrowLeft size={14} />
            Settings
          </Link>

          <div className="mx-auto mt-3 flex size-12 items-center justify-center rounded-2xl border border-blue-300/15 bg-blue-500/[0.08] text-blue-300">
            <GraduationCap size={21} />
          </div>
          <p className="mt-3 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-300">
            Student results
          </p>
          <h1 className="mt-1.5 text-center text-xl font-bold tracking-tight sm:text-2xl">
            Find your student record
          </h1>
          <p className="mt-1.5 text-center text-xs leading-5 text-slate-400 sm:text-sm">
            Enter the same details registered with your housemaster. Your
            information is checked only in the selected project.
          </p>

          <form onSubmit={handleFindStudent} className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="student-full-name"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Student name
              </label>
              <input
                id="student-full-name"
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
                disabled={isSearching}
                placeholder="Enter your registered name"
                className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#080E19] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/40 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="student-emergency-number"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Emergency number
              </label>
              <input
                id="student-emergency-number"
                type="tel"
                autoComplete="tel"
                value={emergencyNumber}
                onChange={(event) => setEmergencyNumber(event.target.value)}
                required
                disabled={isSearching}
                placeholder="Enter your registered emergency number"
                className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#080E19] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/40 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="student-find-password"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Student password
              </label>
              <div className="relative">
                <input
                  id="student-find-password"
                  type={isPasswordVisible ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  disabled={isSearching}
                  placeholder="Enter your student password"
                  className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#080E19] px-4 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/40 disabled:opacity-60"
                />
                <PasswordVisibilityToggle
                  visible={isPasswordVisible}
                  onToggle={() =>
                    setIsPasswordVisible((visible) => !visible)
                  }
                  disabled={isSearching}
                  label="student password"
                />
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-xl border border-rose-300/15 bg-rose-400/[0.06] px-3.5 py-3 text-xs leading-5 text-rose-200"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSearching}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-wait disabled:opacity-60"
            >
              {isSearching ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Search size={17} />
              )}
              {isSearching ? "Finding your record..." : "Find my record"}
            </button>
          </form>

          {foundStudent && (
            <button
              type="button"
              onClick={() => void openStudentResults()}
              className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-blue-400/20 bg-blue-500/[0.07] p-3 text-left transition hover:border-blue-300/35 hover:bg-blue-500/[0.11]"
            >
              {foundStudent.profile_image ? (
                <img
                  src={foundStudent.profile_image}
                  alt=""
                  className="size-11 shrink-0 rounded-xl border border-white/10 object-cover"
                />
              ) : (
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-blue-300/15 bg-blue-500/10 text-blue-200">
                  <GraduationCap size={19} />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-white">
                  {foundStudent.full_name}
                </span>
                <span className="mt-1 block text-xs text-slate-400">
                  {foundStudent.index_number || "Student record found"}
                </span>
              </span>
              <ArrowRight size={17} className="shrink-0 text-blue-300" />
            </button>
          )}
        </section>
      </div>
    </main>
  );
}
