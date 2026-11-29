"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useRole } from "@/components/providers/RoleProvider";

export function AdminOnlyGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAdmin, isLoadingRole } = useRole();

  useEffect(() => {
    if (!isLoadingRole && !isAdmin) {
      router.replace("/facilities");
    }
  }, [isAdmin, isLoadingRole, router]);

  if (isLoadingRole) {
    return (
      <div className="space-y-4 rounded-box border border-base-300 bg-base-100 p-6">
        <div className="skeleton h-8 w-56" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-32 w-full" />
      </div>
    );
  }

  if (!isAdmin) return null;

  return <>{children}</>;
}
