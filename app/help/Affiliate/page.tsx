// app/help/affiliate/page.tsx
import type { Metadata } from "next";
import HelpAffiliateClient from "./client";
import "@/styles/pages/help.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Affiliate program | Help",
  description:
    "How referral links, commissions, affiliate groups, tracking, and payouts work on Thick 9.",
};

export default function HelpAffiliatePage() {
  return <HelpAffiliateClient />;
}
