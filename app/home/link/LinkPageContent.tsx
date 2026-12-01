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
      <main className="min-h-[calc(100dvh-72px)] bg-[#05070D] px-4 py-8 text-white sm:px-6 sm:py-12">
        <div className="mx-auto flex min-h-[420px] max-w-4xl items-center justify-center rounded-[28px] border border-white/[0.06] bg-[#0B1424]/60">
          <HouseHubLinkQR userId={userId} />
        </div>
      </main>
    </>
  );
}
