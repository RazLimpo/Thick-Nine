// app/client-all-friends/page.tsx
import type { Metadata } from "next";
import ClientAllFriendsClient from "./client";
import "@/styles/pages/client-all-friends.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Network | Thick 9",
  description:
    "Manage friend connections, pending requests, favourites, and blocked contacts.",
};

export default function ClientAllFriendsPage() {
  return <ClientAllFriendsClient />;
}
