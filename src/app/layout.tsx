import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { InlineScript } from "@/components/InlineScript";
import { PwaSupport } from "@/components/PwaSupport";
import { ThemeSync } from "@/components/ThemeSync";
import { asset } from "@/lib/basePath";
import { THEME_COLOR, THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Niemiecki w robocie – niemiecki dla kierowców i budowlańców",
  description:
    "Nauka niemieckiego od zera do A2 dla Polaków w transporcie i budowlance: rampa, trasa, plac budowy, regionalizmy.",
  applicationName: "Niemiecki w robocie",
  // instalacja na telefonie; adresy w manifeście są względne, więc działa w każdym podkatalogu
  manifest: asset("/manifest.webmanifest"),
  // ikona i pasek stanu po dodaniu do ekranu początkowego iPhone'a
  icons: { apple: asset("/icons/apple-touch-icon.png") },
  appleWebApp: { title: "Niemiecki", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR.dark,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" data-theme="dark" suppressHydrationWarning className={`${nunito.variable} h-full antialiased`}>
      <head>
        <InlineScript html={THEME_SCRIPT} />
      </head>
      <body className="min-h-full">
        <ThemeSync />
        <PwaSupport />
        {children}
      </body>
    </html>
  );
}
