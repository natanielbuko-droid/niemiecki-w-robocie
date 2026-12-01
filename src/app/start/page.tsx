import type { Metadata } from "next";
import { Onboarding } from "@/components/Onboarding";

export const metadata: Metadata = { title: "Start – Niemiecki w robocie" };

export default function StartPage() {
  return <Onboarding />;
}
