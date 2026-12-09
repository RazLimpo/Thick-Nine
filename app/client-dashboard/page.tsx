// app/client-dashboard/page.tsx
import type { Metadata } from "next";
import ClientDashboardClient from "./client";
import "@/styles/pages/client-dashboard.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Client Dashboard | Thick 9",
  description: "Track orders, manage jobs, favorites, and spending in one place.",
};

export default function ClientDashboardPage() {
  return <ClientDashboardClient />;
}
