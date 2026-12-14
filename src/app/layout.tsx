import type { Metadata } from "next";
import { Geist_Mono, Instrument_Sans, Noto_Sans_Ethiopic } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import QueryProvider from "@/components/providers/QueryProvider";
import { Toaster } from "@/components/ui/sonner";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const notoEthiopic = Noto_Sans_Ethiopic({
  variable: "--font-ethiopic",
  subsets: ["ethiopic"],
  weight: ["400", "500", "600"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Afalagi — Find the Missing, Reunite the Lost",
    template: "%s | Afalagi",
  },
  description:
    "A trusted platform bridging families, communities, and authorities to report missing persons, coordinate sightings, and bring loved ones home safely.",
  keywords: [
    "Afalagi",
    "missing persons",
    "family reunification",
    "lost person report",
    "community search",
  ],
  openGraph: {
    title: "Afalagi — Find the Missing, Reunite the Lost",
    description:
      "Bridging families, communities, and authorities to report missing persons and reunite loved ones safely.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${instrumentSans.variable} ${notoEthiopic.variable} ${geistMono.variable} min-h-screen flex flex-col bg-background text-foreground`}
      >
        <LanguageProvider>
          <QueryProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Toaster position="top-center" />
          </QueryProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
