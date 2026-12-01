import Header from "@/components/Header";

type LinkAnimationPageProps = {
  params: Promise<{ userId: string }>;
};

export default async function LinkAnimationPage({
  params,
}: LinkAnimationPageProps) {
  const { userId } = await params;

  return (
    <>
      <Header />
      <main
        data-user-id={userId}
        aria-label="Account linking animation"
        className="min-h-[calc(100dvh-72px)] bg-[#05070D]"
      />
    </>
  );
}
