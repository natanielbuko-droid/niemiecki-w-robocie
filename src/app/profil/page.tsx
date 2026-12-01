import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { Profile } from "@/components/Profile";

export const metadata: Metadata = { title: "Profil – Niemiecki w robocie" };

export default function ProfilePage() {
  return (
    <AppShell>
      <Profile />
    </AppShell>
  );
}
