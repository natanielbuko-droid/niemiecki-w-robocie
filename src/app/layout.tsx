import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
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
  themeColor: "#ffb800",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${nunito.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
