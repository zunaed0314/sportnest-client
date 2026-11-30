import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";

export const getServerSession = async () => {
  const auth = await getAuth();
  return auth.api.getSession({
    headers: await headers(),
  });
};

export const getServerBearerToken = async (): Promise<string | null> => {
  try {
    const auth = await getAuth();
    const result = await auth.api.getToken({
      headers: await headers(),
    });

    return result?.token ?? null;
  } catch {
    return null;
  }
};