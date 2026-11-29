import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SportNest | Book Sports Facilities Effortlessly",
  description:
    "Discover, compare, and book sports turfs, courts, pools, and arenas near you.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} min-h-screen bg-base-100 text-base-content antialiased`}
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
