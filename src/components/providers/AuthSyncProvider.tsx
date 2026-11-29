"use client";

import { useEffect, useRef } from "react";
import { useSession } from "@/lib/auth-client";
import {
  clearExpressAuthCookie,
  syncExpressAuthCookie,
} from "@/lib/express-auth-sync";

export function AuthSyncProvider() {
  const { data: session, isPending } = useSession();
  const syncedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isPending) return;

    const userId = session?.user?.id ?? null;

    if (userId && syncedUserIdRef.current !== userId) {
      syncedUserIdRef.current = userId;
      void syncExpressAuthCookie().then((ok) => {
        if (!ok) {
          syncedUserIdRef.current = null;
        }
      });
      return;
    }

    if (!userId && syncedUserIdRef.current !== null) {
      syncedUserIdRef.current = null;
      void clearExpressAuthCookie();
    }
  }, [session?.user?.id, isPending]);

  return null;
}
