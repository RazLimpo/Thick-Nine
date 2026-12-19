// app/affiliate-profile/[id]/page.tsx
import type { Metadata } from "next";
import AffiliateProfileClient from "./client";
import "@/styles/pages/affiliate-profile.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Affiliate Profile | Thick 9",
  description:
    "Public affiliate profile — recommended services, referral tools, media kits, and performance.",
};

export default function AffiliateProfilePage({
  params,
}: {
  params: { id: string } | Promise<{ id: string }>;
}) {
  return <AffiliateProfileClient params={params} />;
}
