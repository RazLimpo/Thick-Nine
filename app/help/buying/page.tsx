// app/help/buying/page.tsx
import type { Metadata } from "next";
import HelpBuyingClient from "./client";
import "@/styles/pages/help.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buying on Thick 9 | Help",
  description:
    "How to find services, pay with escrow, track orders, complete work, and raise disputes on Thick 9.",
};

export default function HelpBuyingPage() {
  return <HelpBuyingClient />;
}
