import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingScreen } from "@/components/AppShell";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { REVIEW_ID } from "@/lib/path";
import { ALL_LESSONS, getLesson } from "@/data/curriculum";

export function generateStaticParams() {
  return [...ALL_LESSONS.map((l) => ({ id: l.id })), { id: REVIEW_ID }];
}

export async function generateMetadata({ params }: PageProps<"/lekcja/[id]">): Promise<Metadata> {
  const { id } = await params;
  const title = id === REVIEW_ID ? "Napraw błędy" : (getLesson(id)?.title ?? "Lekcja");
  return { title: `${title} – Niemiecki w robocie` };
}

export default function LessonPage({ params }: PageProps<"/lekcja/[id]">) {
  // params czytane wewnątrz <Suspense>, żeby nawigacja była natychmiastowa (Cache Components)
  return (
    <Suspense fallback={<LoadingScreen />}>
      {params.then(({ id }) => (
        <LessonPlayer key={id} lessonId={id} />
      ))}
    </Suspense>
  );
}
