import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { InlineScript } from "@/components/InlineScript";
import { ThemeSync } from "@/components/ThemeSync";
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
        {children}
      </body>
    </html>
  );
}
