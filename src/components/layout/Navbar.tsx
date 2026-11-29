"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { MdAdminPanelSettings, MdSportsSoccer } from "react-icons/md";
import { ArrowRightFromSquare, Bars, Plus } from "@gravity-ui/icons";
import { useSession } from "@/lib/auth-client";
import { useRole } from "@/components/providers/RoleProvider";
import { signOutEverywhere } from "@/lib/express-auth-sync";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/facilities", label: "Facilities" },
  { href: "/#how-it-works", label: "How It Works" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { isAdmin } = useRole();

  const user = session?.user;
  const initials = (user?.name || user?.email || "U").slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    await signOutEverywhere();
    toast.success("Signed out successfully.");
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    if (href === "/facilities") {
      return (
        pathname === "/facilities" ||
        (pathname.startsWith("/facilities/") && pathname !== "/facilities/new")
      );
    }
    return pathname.startsWith(href);
  };

  const desktopLinkClass = (href: string) =>
    isActive(href)
      ? "bg-selected text-selected-content font-semibold"
      : "text-hero-content1 hover:bg-base-100/20 hover:text-hero-content2";

  const mobileLinkClass = (href: string) =>
    isActive(href)
      ? "bg-selected text-selected-content font-semibold"
      : "text-base-content";

  return (
    <header className="sticky top-0 z-40 border-b border-border-custom bg-hero/95 text-hero-content1 backdrop-blur">
      <div className="navbar mx-auto max-w-7xl px-4">
        <div className="navbar-start gap-2">
          <div className="dropdown lg:hidden">
            <div
              tabIndex={0}
              role="button"
              aria-label="Open navigation menu"
              className="btn btn-ghost btn-sm btn-square text-hero-content1 hover:bg-base-100/20"
            >
              <Bars className="h-5 w-5" />
            </div>
            <ul
              tabIndex={0}
              className="menu menu-sm dropdown-content z-50 mt-3 w-52 rounded-box border border-base-300 bg-base-100 p-2 text-base-content shadow-lg"
            >
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={mobileLinkClass(link.href)}>
                    {link.label}
                  </Link>
                </li>
              ))}
              {user && (
                <>
                  <li>
                    <Link
                      href="/dashboard"
                      className={mobileLinkClass("/dashboard")}
                    >
                      Dashboard
                    </Link>
                  </li>
                  {isAdmin && (
                    <>
                      <li>
                        <Link
                          href="/admin"
                          className={mobileLinkClass("/admin")}
                        >
                          Admin
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/facilities/new"
                          className={mobileLinkClass("/facilities/new")}
                        >
                          List Facility
                        </Link>
                      </li>
                    </>
                  )}
                </>
              )}
            </ul>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold text-hero-content2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-content">
              <MdSportsSoccer className="h-5 w-5" />
            </span>
            <span>
              Sport<span className="text-primary">Nest</span>
            </span>
          </Link>
        </div>

        <nav className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal gap-1 px-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={desktopLinkClass(link.href)}>
                  {link.label}
                </Link>
              </li>
            ))}
            {user && (
              <li>
                <Link
                  href="/dashboard"
                  className={desktopLinkClass("/dashboard")}
                >
                  Dashboard
                </Link>
              </li>
            )}
            {user && isAdmin && (
              <li>
                <Link href="/admin" className={desktopLinkClass("/admin")}>
                  Admin
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <div className="navbar-end gap-2">
          <ThemeToggle />

          {isPending ? (
            <div className="skeleton h-8 w-24 rounded-btn" />
          ) : user ? (
            <>
              {isAdmin && (
                <Link
                  href="/facilities/new"
                  className="btn btn-sm hidden gap-1.5 border-0 bg-button-special text-button-special-content hover:opacity-90 sm:inline-flex"
                >
                  <Plus className="h-4 w-4" />
                  List Facility
                </Link>
              )}

              <div className="dropdown dropdown-end">
                <div
                  tabIndex={0}
                  role="button"
                  aria-label="User menu"
                  className="btn btn-ghost btn-circle avatar avatar-placeholder hover:bg-base-100/20"
                >
                  <div className="w-9 rounded-full bg-neutral text-neutral-content">
                    <span className="text-xs font-semibold">{initials}</span>
                  </div>
                </div>
                <ul
                  tabIndex={0}
                  className="menu menu-sm dropdown-content z-50 mt-3 w-60 rounded-box border border-base-300 bg-base-100 p-2 text-base-content shadow-lg"
                >
                  <li className="menu-title px-3 py-1.5">
                    <span className="truncate font-semibold text-base-content">
                      {user.name || "SportNest Member"}
                    </span>
                    <span className="block truncate text-xs font-normal text-base-content/60">
                      {user.email}
                    </span>
                  </li>
                  <div className="divider my-0.5" />
                  <li>
                    <Link href="/dashboard">My Dashboard</Link>
                  </li>
                  {isAdmin && (
                    <>
                      <li>
                        <Link href="/facilities/new">List a Facility</Link>
                      </li>
                      <div className="divider my-0.5" />
                      <li>
                        <Link href="/admin" className="text-primary">
                          <MdAdminPanelSettings className="h-4 w-4" />
                          Admin Analytics
                        </Link>
                      </li>
                    </>
                  )}
                  <div className="divider my-0.5" />
                  <li>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="text-error"
                    >
                      <ArrowRightFromSquare className="h-4 w-4" />
                      Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="btn btn-ghost btn-sm text-hero-content1 hover:bg-base-100/20 hover:text-hero-content2"
              >
                Sign In
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
