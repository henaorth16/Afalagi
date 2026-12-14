import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import QueryProvider from "@/components/providers/QueryProvider";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased dark min-h-screen flex flex-col`}
      >
        <QueryProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Toaster position="top-center" />
        </QueryProvider>
      </body>
    </html>
  );
}
