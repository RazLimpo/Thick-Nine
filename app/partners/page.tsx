// app/partners/page.tsx
import type { Metadata } from "next";
import PartnersClient from "./client";
import "@/styles/pages/help.css";
import "@/styles/pages/about-pages.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partnerships | Thick 9",
  description:
    "Partner with Thick 9 — institutional, corporate, and platform collaborations for talent and opportunity across Africa.",
};

export default function PartnersPage() {
  return <PartnersClient />;
}
