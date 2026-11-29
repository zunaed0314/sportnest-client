"use client";

import Link from "next/link";
import { Plus } from "@gravity-ui/icons";
import { useRole } from "@/components/providers/RoleProvider";

export function ListVenueCta() {
  const { isAdmin } = useRole();

  if (!isAdmin) return null;

  return (
    <Link
      href="/facilities/new"
      className="btn btn-sm gap-1.5 border-0 bg-button-special text-button-special-content hover:opacity-90"
    >
      <Plus className="h-4 w-4" />
      List Your Venue
    </Link>
  );
}
