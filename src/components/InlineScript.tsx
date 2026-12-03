"use client";

/**
 * Skrypt wykonywany podczas wczytywania HTML. Przy renderowaniu w przeglądarce dostaje
 * typ text/plain, dzięki czemu React nie ostrzega o znaczniku <script>
 * (wzorzec z docs Next.js: preventing-flash-before-hydration).
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
