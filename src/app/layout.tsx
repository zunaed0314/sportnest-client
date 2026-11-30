// import dns from "node:dns";
// dns.setServers(["8.8.8.8", "1.1.1.1"]);
import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SportNest | Book Sports Facilities Effortlessly",
  description:
    "Discover, compare, and book sports turfs, courts, pools, and arenas near you.",
};

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border-custom bg-hero/95 backdrop-blur" />
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} flex min-h-screen flex-col bg-base-100 text-base-content antialiased`}
      >
        <AppProviders>
          <Suspense fallback={<NavbarFallback />}>
            <Navbar />
          </Suspense>
          <div className="flex-1">{children}</div>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
