"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useSession } from "@/lib/auth-client";
import { authApi } from "@/lib/api";
import { withAuthRetry } from "@/lib/express-auth-sync";
import type { UserRole } from "@/types/api";

type Role = UserRole | null;

type RoleContextValue = {
  isAdmin: boolean;
  role: Role;
  isLoadingRole: boolean;
};

const RoleContext = createContext<RoleContextValue>({
  isAdmin: false,
  role: null,
  isLoadingRole: true,
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const userEmail = session?.user?.email?.toLowerCase() ?? "";

  const [resolved, setResolved] = useState<{
    email: string;
    role: Role;
  } | null>(null);

  useEffect(() => {
    if (isPending || !userEmail) return;

    let cancelled = false;

    const loadRole = async () => {
      try {
        const res = await withAuthRetry(() => authApi.getMe());
        if (cancelled) return;
        setResolved({
          email: userEmail,
          role: res.user.role === "admin" ? "admin" : "user",
        });
      } catch {
        if (cancelled) return;
        setResolved({ email: userEmail, role: "user" });
      }
    };

    void loadRole();

    return () => {
      cancelled = true;
    };
  }, [isPending, userEmail]);

  const isLoadingRole =
    isPending || (Boolean(userEmail) && resolved?.email !== userEmail);

  const role: Role =
    !isPending && userEmail && resolved?.email === userEmail
      ? resolved.role
      : null;

  return (
    <RoleContext.Provider
      value={{
        isAdmin: role === "admin",
        role,
        isLoadingRole,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
