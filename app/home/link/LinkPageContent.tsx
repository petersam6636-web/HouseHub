"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";

const HouseHubLinkQR = dynamic(() => import("./HouseHubLinkQR"), {
  ssr: false,
});

export default function LinkPageContent() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("id");

  return (
    <>
      <Header />
      <main className="flex min-h-[calc(100dvh-72px)] items-center justify-center overflow-hidden bg-[#05070D] px-3 py-4 text-white sm:px-6">
        <div className="mx-auto flex w-full max-w-md items-center justify-center rounded-[28px] border border-white/[0.06] bg-[#0B1424]/60 p-2 sm:p-4">
          <HouseHubLinkQR userId={userId} />
        </div>
      </main>
    </>
  );
}
