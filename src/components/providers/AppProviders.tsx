"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "react-hot-toast";
import { AuthSyncProvider } from "@/components/providers/AuthSyncProvider";
import { RoleProvider } from "@/components/providers/RoleProvider";

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="light"
      themes={["light", "dark"]}
      enableSystem={false}
      disableTransitionOnChange
    >
      <AuthSyncProvider />
      <RoleProvider>
        {children}
        <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      </RoleProvider>
    </ThemeProvider>
  );
}
