import { Suspense } from "react";
import ElderCheckInView from "@/components/elder-check-in-view";

async function CheckInTokenContent({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <ElderCheckInView token={token} />;
}

export default function CheckInTokenPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#090D16]" />}>
      <CheckInTokenContent params={params} />
    </Suspense>
  );
}
