"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { Envelope, Lock } from "@gravity-ui/icons";
import { signIn } from "@/lib/auth-client";
import { syncExpressAuthCookie } from "@/lib/express-auth-sync";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    const { error } = await signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      toast.error(error.message || "Invalid email or password.");
      return;
    }

    const synced = await syncExpressAuthCookie();
    if (!synced) {
      toast.error("Signed in, but could not sync API session. Try refreshing.");
    } else {
      toast.success("Welcome back!");
    }

    router.push("/");
    router.refresh();
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: "/",
    });

    if (error) {
      setIsGoogleLoading(false);
      toast.error(error.message || "Google sign-in failed.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md border border-base-300 bg-base-100 shadow-xl">
        <div className="card-body gap-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Sign in to SportNest</h1>
            <p className="mt-1 text-sm text-base-content/70">
              Book turfs, courts, and arenas in seconds
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading || isSubmitting}
            className="btn btn-outline w-full gap-2"
          >
            {isGoogleLoading ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <FcGoogle className="h-5 w-5" />
            )}
            Continue with Google
          </button>

          <div className="divider my-0 text-xs text-base-content/50">
            OR SIGN IN WITH EMAIL
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Email</legend>
              <label className="input w-full">
                <Envelope className="h-4 w-4 opacity-60" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  {...register("email")}
                />
              </label>
              {errors.email && (
                <p className="mt-1 text-xs text-error">
                  {errors.email.message}
                </p>
              )}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">Password</legend>
              <label className="input w-full">
                <Lock className="h-4 w-4 opacity-60" />
                <input
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  {...register("password")}
                />
              </label>
              {errors.password && (
                <p className="mt-1 text-xs text-error">
                  {errors.password.message}
                </p>
              )}
            </fieldset>

            <button
              type="submit"
              disabled={isSubmitting || isGoogleLoading}
              className="btn btn-primary w-full"
            >
              {isSubmitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <p className="text-center text-sm text-base-content/70">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="link link-primary font-medium">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
