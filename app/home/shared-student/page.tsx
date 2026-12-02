import { Suspense } from "react";
import SharedStudentResults from "@/components/students/SharedStudentResults";

export default function SharedStudentResultsRoute() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-[#05070D] text-sm text-slate-400">
          Loading student results...
        </main>
      }
    >
      <SharedStudentResults />
    </Suspense>
  );
}
