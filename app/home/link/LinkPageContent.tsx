"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import LinkPasswordPrompt from "@/components/LinkPasswordPrompt";

const HouseHubLinkQR = dynamic(() => import("./HouseHubLinkQR"), {
  ssr: false,
});

export default function LinkPageContent() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("id");
  const [authorizedUserId, setAuthorizedUserId] = useState<string | null>(null);
  const validUserId =
    userId !== null &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      userId
    );

  return (
    <>
      <Header />
      <main className="flex min-h-[calc(100dvh-72px)] items-center justify-center overflow-hidden bg-[#05070D] px-3 py-4 text-white sm:px-6">
        <div className="mx-auto w-full max-w-md">
          <Link
            href="/home/settings"
            className="mb-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 text-xs font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
          >
            <ArrowLeft size={15} />
            Back to settings
          </Link>
          <div className="flex w-full items-center justify-center rounded-[28px] border border-white/[0.06] bg-[#0B1424]/60 p-2 sm:p-4">
            {authorizedUserId && authorizedUserId === userId ? (
              <HouseHubLinkQR userId={userId} />
            ) : validUserId ? (
              <div className="flex min-h-80 w-full items-center justify-center text-sm text-slate-400">
                Verify your link password to view your QR code.
              </div>
            ) : (
              <div className="flex min-h-80 w-full items-center justify-center px-6 text-center text-sm text-slate-400">
                Your QR code is unavailable. Open Links from your account
                settings.
              </div>
            )}
          </div>
        </div>
      </main>
      {validUserId && authorizedUserId !== userId && (
        <LinkPasswordPrompt
          returnTo={`/home/link?id=${encodeURIComponent(userId)}`}
          backHref="/home/settings"
          expectedUserId={userId}
          onAuthorized={setAuthorizedUserId}
        />
      )}
    </>
  );
}
