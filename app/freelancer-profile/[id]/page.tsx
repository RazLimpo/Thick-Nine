// app/freelancer-profile/[id]/page.tsx
import type { Metadata } from "next";
import FreelancerProfileClient from "./client";
import "@/styles/pages/freelancer-profile.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Freelancer Profile | Thick 9",
  description:
    "View freelancer skills, portfolio, services, reviews, and trust signals on Thick 9.",
};

export default function FreelancerProfilePage({
  params,
}: {
  params: { id: string } | Promise<{ id: string }>;
}) {
  return <FreelancerProfileClient params={params} />;
}
