import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { Dictionary } from "@/components/Dictionary";

export const metadata: Metadata = { title: "Słowniczek – Niemiecki w robocie" };

export default function DictionaryPage() {
  return (
    <AppShell>
      <Dictionary />
    </AppShell>
  );
}
