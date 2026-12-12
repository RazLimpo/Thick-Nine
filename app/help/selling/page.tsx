// app/help/selling/page.tsx
import type { Metadata } from "next";
import HelpSellingClient from "./client";
import "@/styles/pages/help.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Selling on Thick 9 | Help",
  description:
    "How to post services, manage orders, deliver work, boost listings, and withdraw earnings on Thick 9.",
};

export default function HelpSellingPage() {
  return <HelpSellingClient />;
}
