import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { ApiError, authApi } from "@/lib/api";
import { getServerBearerToken } from "@/lib/server-auth";

export async function ServerAdminGate({ children }: { children: ReactNode }) {
  const token = await getServerBearerToken();

  if (!token) {
    redirect("/login");
  }

  let authState: "admin" | "forbidden" | "unauthenticated" | "error" = "error";

  try {
    const res = await authApi.getMe(token);
    authState = res.user.role === "admin" ? "admin" : "forbidden";
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      authState = "unauthenticated";
    } else if (err instanceof ApiError && err.status === 403) {
      authState = "forbidden";
    } else {
      authState = "error";
    }
  }

  if (authState === "unauthenticated") redirect("/login");
  if (authState === "forbidden") redirect("/dashboard");

  if (authState === "error") {
    return (
      <div role="alert" className="alert alert-warning">
        <span>
          Could not verify admin session right now. Make sure the SportNest API
          server is running.
        </span>
      </div>
    );
  }

  return <>{children}</>;
}
