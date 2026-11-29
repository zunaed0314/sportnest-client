import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MdArrowBack } from "react-icons/md";
import { ApiError, authApi } from "@/lib/api";
import { getServerBearerToken } from "@/lib/server-auth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

async function AdminGate() {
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

  if (authState === "unauthenticated") {
    redirect("/login");
  }

  if (authState === "forbidden") {
    redirect("/dashboard");
  }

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

  return <AdminDashboard />;
}

export default function AdminPage() {
  return (
    <main className="bg-base-100 text-base-content">
      <section className="border-b border-border-custom bg-hero text-hero-content1">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <Link
            href="/dashboard"
            className="btn btn-ghost btn-xs mb-3 gap-1 px-0 text-hero-content1 hover:bg-transparent hover:text-hero-content2"
          >
            <MdArrowBack className="h-4 w-4" />
            Back to dashboard
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight text-hero-content2">
            Admin Control Center
          </h1>
          <p className="mt-1 text-sm text-hero-content1">
            Platform analytics, booking approval queue, and full venue
            management.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <Suspense
          fallback={
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-28 rounded-box" />
              ))}
            </div>
          }
        >
          <AdminGate />
        </Suspense>
      </section>
    </main>
  );
}
