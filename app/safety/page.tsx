// app/safety/page.tsx
import type { Metadata } from "next";
import SafetyClient from "./client";
import "@/styles/pages/help.css";
import "@/styles/pages/safety.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trust & Safety | Thick 9",
  description:
    "How Thick 9 protects buyers and sellers with escrow, disputes, reporting, and account security.",
};

export default function SafetyPage() {
  return <SafetyClient />;
}
