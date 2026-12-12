// app/help/page.tsx
import type { Metadata } from "next";
import HelpIndexClient from "./client";
import "@/styles/pages/help.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Help Center | Thick 9",
  description: "Guides for buying, selling, and growing with Thick 9.",
};

export default function HelpPage() {
  return <HelpIndexClient />;
}
