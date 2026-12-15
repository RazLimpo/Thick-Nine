// app/careers/page.tsx
import type { Metadata } from "next";
import CareersClient from "./client";
import "@/styles/pages/help.css";
import "@/styles/pages/about-pages.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Careers | Thick 9",
  description:
    "Join the team building Thick 9 — an Africa-first marketplace connecting talent with opportunity.",
};

export default function CareersPage() {
  return <CareersClient />;
}
