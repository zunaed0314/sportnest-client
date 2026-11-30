import dns from "node:dns";
if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}
import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-auth";

async function GuestOnlyGate({ children }: { children: ReactNode }) {
  let isLoggedIn = false;

  try {
    const session = await getServerSession();
    isLoggedIn = Boolean(session?.user);
  } catch {
    isLoggedIn = false;
  }

  if (isLoggedIn) {
    redirect("/dashboard");
  }

  return <>{children}</>;
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center px-4 py-12">
          <div className="skeleton h-[440px] w-full max-w-md rounded-box" />
        </main>
      }
    >
      <GuestOnlyGate>{children}</GuestOnlyGate>
    </Suspense>
  );
}
