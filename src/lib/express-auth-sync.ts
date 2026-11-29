import { authClient } from "@/lib/auth-client";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5006"
).replace(/\/+$/, "");

export const syncExpressAuthCookie = async (): Promise<boolean> => {
  const { data, error } = await authClient.token();

  if (error || !data?.token) {
    return false;
  }

  const response = await fetch(`${API_URL}/auth/jwt`, {
    method: "POST",
    credentials: "include",
    headers: {
      Authorization: `Bearer ${data.token}`,
    },
  });

  return response.ok;
};

export const clearExpressAuthCookie = async (): Promise<void> => {
  try {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // Best-effort cleanup even if the API server is temporarily unreachable
  }
};

export const signOutEverywhere = async (): Promise<void> => {
  await clearExpressAuthCookie();
  await authClient.signOut();
};
