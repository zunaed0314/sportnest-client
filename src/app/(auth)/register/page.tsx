"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { Envelope, Lock, Person } from "@gravity-ui/icons";
import { signIn, signUp } from "@/lib/auth-client";
import { syncExpressAuthCookie } from "@/lib/express-auth-sync";

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(60, "Name is too long."),
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    const { error } = await signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
    });

    if (error) {
      toast.error(error.message || "Could not create account.");
      return;
    }

    const synced = await syncExpressAuthCookie();
    if (!synced) {
      toast.error(
        "Account created, but API session sync failed. Try refreshing.",
      );
    } else {
      toast.success("Account created! Welcome to SportNest.");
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
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="mt-1 text-sm text-base-content/70">
              Join SportNest to book or list sports facilities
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
            OR REGISTER WITH EMAIL
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Full Name</legend>
              <label className="input w-full">
                <Person className="h-4 w-4 opacity-60" />
                <input
                  type="text"
                  placeholder="Alex Rahman"
                  autoComplete="name"
                  {...register("name")}
                />
              </label>
              {errors.name && (
                <p className="mt-1 text-xs text-error">{errors.name.message}</p>
              )}
            </fieldset>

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
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  {...register("password")}
                />
              </label>
              {errors.password && (
                <p className="mt-1 text-xs text-error">
                  {errors.password.message}
                </p>
              )}
            </fieldset>

            <fieldset className="fieldset">
              <legend className="fieldset-legend">Confirm Password</legend>
              <label className="input w-full">
                <Lock className="h-4 w-4 opacity-60" />
                <input
                  type="password"
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  {...register("confirmPassword")}
                />
              </label>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-error">
                  {errors.confirmPassword.message}
                </p>
              )}
            </fieldset>

            <button
              type="submit"
              disabled={isSubmitting || isGoogleLoading}
              className="btn btn-primary mt-2 w-full"
            >
              {isSubmitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <p className="text-center text-sm text-base-content/70">
            Already have an account?{" "}
            <Link href="/login" className="link link-primary font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
