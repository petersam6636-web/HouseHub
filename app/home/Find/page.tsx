import { Suspense } from "react";
import FindPage from "@/components/students/FindPage";

export default function FindStudentRoute() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-[#0b1220] text-sm text-slate-400">
          Loading student lookup...
        </main>
      }
    >
      <FindPage />
    </Suspense>
  );
}
