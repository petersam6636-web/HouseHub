import Header from "@/components/Header";
import { Suspense } from "react";

type LinkAnimationPageProps = {
  params: Promise<{ userId: string }>;
};

export default function LinkAnimationPage({ params }: LinkAnimationPageProps) {
  return (
    <>
      <Header />
      <Suspense
        fallback={
          <main
            aria-label="Account linking animation"
            className="min-h-[calc(100dvh-72px)] bg-[#05070D]"
          />
        }
      >
        <LinkAnimationContent params={params} />
      </Suspense>
    </>
  );
}

async function LinkAnimationContent({ params }: LinkAnimationPageProps) {
  const { userId } = await params;

  return (
    <main
      data-user-id={userId}
      aria-label="Account linking animation"
      className="min-h-[calc(100dvh-72px)] bg-[#05070D]"
    />
  );
}
