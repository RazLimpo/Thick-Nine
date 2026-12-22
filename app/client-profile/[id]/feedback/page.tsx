// app/client-profile/[id]/feedback/page.tsx
import type { Metadata } from "next";
import ClientFeedbackClient from "./client";
import "@/styles/pages/client-all-feedback.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Feedback Analysis | Thick 9",
  description: "Hiring feedback and review history for this client.",
};

export default async function ClientFeedbackPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  const { id } = await Promise.resolve(params);
  return <ClientFeedbackClient clientId={id} />;
}
