"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Calendar, Clock } from "@gravity-ui/icons";
import {
  MdAdminPanelSettings,
  MdChevronLeft,
  MdChevronRight,
  MdClose,
  MdPayment,
  MdSearch,
} from "react-icons/md";
import { useSession } from "@/lib/auth-client";
import { useRole } from "@/components/providers/RoleProvider";
import { ApiError, bookingsApi, paymentsApi, statsApi } from "@/lib/api";
import { withAuthRetry } from "@/lib/express-auth-sync";
import type {
  Booking,
  BookingStatus,
  CustomerStats,
  PaginationMeta,
  PaymentStatus,
} from "@/types/api";
import { CustomerSummaryCards } from "@/components/dashboard/CustomerSummaryCards";
import { CustomerActivityChart } from "@/components/dashboard/CustomerActivityChart";

type StatusFilter = "all" | BookingStatus;

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending_payment", label: "Awaiting Payment" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "expired", label: "Expired" },
];

const STATUS_META: Record<BookingStatus, { label: string; badge: string }> = {
  pending_payment: { label: "Awaiting Payment", badge: "badge-warning" },
  pending: { label: "Pending", badge: "badge-warning" },
  confirmed: { label: "Confirmed", badge: "badge-success" },
  cancelled: { label: "Cancelled", badge: "badge-error" },
  expired: { label: "Expired", badge: "badge-ghost" },
};

const PAYMENT_META: Record<PaymentStatus, { label: string; badge: string }> = {
  unpaid: { label: "Unpaid Hold", badge: "badge-outline badge-warning" },
  advance_paid: {
    label: "30% Advance Paid",
    badge: "badge-outline badge-success",
  },
  paid: { label: "Paid in Full", badge: "badge-outline badge-success" },
  failed: { label: "Payment Failed", badge: "badge-outline badge-error" },
  cancelled: { label: "Payment Cancelled", badge: "badge-outline" },
  expired: { label: "Hold Expired", badge: "badge-outline" },
};

export function DashboardClient() {
  const { data: session, isPending: isSessionPending } = useSession();
  const { isAdmin } = useRole();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [loadedBookingsKey, setLoadedBookingsKey] = useState<string>("");

  const [customerStats, setCustomerStats] = useState<CustomerStats | null>(
    null,
  );
  const [loadedStatsKey, setLoadedStatsKey] = useState<string>("");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  const user = session?.user;
  const userEmail = user?.email ?? "";

  const bookingsKey = userEmail
    ? `${userEmail}|${statusFilter}|${page}|${refreshTick}`
    : "";
  const statsKey = userEmail ? `${userEmail}|${refreshTick}` : "";

  const isLoadingBookings =
    Boolean(bookingsKey) && loadedBookingsKey !== bookingsKey;
  const isLoadingStats = Boolean(statsKey) && loadedStatsKey !== statsKey;

  useEffect(() => {
    if (!statsKey) return;

    let cancelled = false;

    withAuthRetry(() => statsApi.customer())
      .then((res) => {
        if (cancelled) return;
        setCustomerStats(res.data);
      })
      .catch(() => {
        if (cancelled) return;
        setCustomerStats(null);
      })
      .finally(() => {
        if (!cancelled) setLoadedStatsKey(statsKey);
      });

    return () => {
      cancelled = true;
    };
  }, [statsKey]);

  useEffect(() => {
    if (!bookingsKey) return;

    let cancelled = false;

    const loadBookings = async () => {
      try {
        const response = await withAuthRetry(() =>
          bookingsApi.getMyBookings({
            status: statusFilter === "all" ? undefined : statusFilter,
            page,
            limit: 8,
          }),
        );
        if (cancelled) return;
        setBookings(response.data);
        setPagination(response.pagination);
        setFetchError(null);
      } catch (err) {
        if (cancelled) return;
        setFetchError(
          err instanceof ApiError
            ? err.message
            : "Could not load your bookings. Check that the API server is running.",
        );
      } finally {
        if (!cancelled) setLoadedBookingsKey(bookingsKey);
      }
    };

    void loadBookings();

    return () => {
      cancelled = true;
    };
  }, [bookingsKey, statusFilter, page]);

  const handleCancelBooking = async (bookingId: string) => {
    setBusyId(bookingId);
    try {
      await withAuthRetry(() =>
        bookingsApi.updateStatus(bookingId, "cancelled"),
      );
      toast.success("Booking cancelled.");
      setRefreshTick((n) => n + 1);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to cancel booking.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleResumePayment = async (bookingId: string) => {
    setPayingId(bookingId);
    try {
      const paymentRes = await withAuthRetry(() => paymentsApi.init(bookingId));
      window.location.assign(paymentRes.url);
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not resume checkout. The hold may have expired.",
      );
      setPayingId(null);
      setRefreshTick((n) => n + 1);
    }
  };

  if (isSessionPending) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-28 rounded-box" />
          ))}
        </div>
        <div className="skeleton h-52 w-full rounded-box" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-box border border-base-300 bg-base-100 p-10 text-center">
        <h2 className="text-xl font-bold">Sign in to view your dashboard</h2>
        <p className="mt-2 text-sm text-base-content/70">
          Track your upcoming matches, booking history, and monthly activity.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login" className="btn btn-primary btn-sm">
            Sign In
          </Link>
          <Link href="/register" className="btn btn-outline btn-sm">
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-box border border-border-custom bg-hero px-4 py-3 text-sm text-hero-content1">
          <span className="inline-flex items-center gap-2 font-semibold text-hero-content2">
            <MdAdminPanelSettings className="h-5 w-5 text-primary" />
            Signed in as Platform Admin
          </span>
          <Link
            href="/admin"
            className="btn btn-xs border-0 bg-button-special text-button-special-content hover:opacity-90"
          >
            Open Admin Control Center
          </Link>
        </div>
      )}

      <CustomerSummaryCards
        kpis={customerStats?.kpis ?? null}
        loading={isLoadingStats}
      />
      <CustomerActivityChart
        data={customerStats?.monthlyActivity ?? null}
        loading={isLoadingStats}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-base-300 pb-4 pt-2">
        <div>
          <h2 className="text-xl font-bold">My Bookings</h2>
          <p className="text-xs text-base-content/65">
            Complete pending advance payments, track confirmed slots, or cancel
            upcoming reservations.
          </p>
        </div>

        <Link href="/facilities" className="btn btn-primary btn-sm gap-1.5">
          <MdSearch className="h-4 w-4" />
          Book Another Slot
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-base-content/60">
          Status:
        </span>
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => {
              setStatusFilter(filter.value);
              setPage(1);
            }}
            className={
              statusFilter === filter.value
                ? "btn btn-xs border-0 bg-primary text-primary-content"
                : "btn btn-xs border border-base-300 bg-base-200 text-base-content hover:border-primary"
            }
          >
            {filter.label}
          </button>
        ))}
      </div>

      {fetchError && !isLoadingBookings && (
        <div role="alert" className="alert alert-warning">
          <span>{fetchError}</span>
        </div>
      )}

      {isLoadingBookings ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton h-24 w-full rounded-box border border-base-300"
            />
          ))}
        </div>
      ) : !fetchError && bookings.length === 0 ? (
        <div className="rounded-box border border-base-300 bg-base-200 px-6 py-14 text-center">
          <h3 className="text-lg font-semibold">No bookings found</h3>
          <p className="mt-1 text-sm text-base-content/70">
            Browse available sports venues and reserve your first slot.
          </p>
          <Link href="/facilities" className="btn btn-primary btn-sm mt-5">
            Explore Facilities
          </Link>
        </div>
      ) : !fetchError ? (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const isBusy = busyId === booking._id;
            const isPaying = payingId === booking._id;
            const statusMeta = STATUS_META[booking.status] ?? {
              label: booking.status,
              badge: "badge-ghost",
            };
            const paymentMeta = booking.payment_status
              ? PAYMENT_META[booking.payment_status]
              : null;

            const canPay = booking.status === "pending_payment";
            const canCancel =
              booking.status !== "cancelled" && booking.status !== "expired";

            const paidAmount = booking.paid_amount ?? 0;
            const dueAmount =
              booking.due_amount ??
              Math.max(0, booking.total_price - paidAmount);
            const advanceAmount =
              booking.advance_amount ?? Math.round(booking.total_price * 0.3);

            return (
              <article
                key={booking._id}
                className="flex flex-col justify-between gap-4 rounded-box border border-base-300 bg-base-100 p-5 md:flex-row md:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/facilities/${booking.facility_id}`}
                      className="text-lg font-bold hover:text-primary"
                    >
                      {booking.facility_name}
                    </Link>
                    <span
                      className={`badge badge-sm font-semibold ${statusMeta.badge}`}
                    >
                      {statusMeta.label}
                    </span>
                    {paymentMeta && (
                      <span className={`badge badge-xs ${paymentMeta.badge}`}>
                        {paymentMeta.label}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-base-content/75">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-primary" />
                      {booking.booking_date}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-primary" />
                      {booking.time_slot} ({booking.hours} hr)
                    </span>
                    {booking.tran_id && (
                      <span className="font-mono text-xs text-base-content/60">
                        Trx: {booking.tran_id}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-base-300 pt-3 md:border-t-0 md:pt-0">
                  <div className="text-left md:text-right">
                    <p className="text-xs text-base-content/60">
                      Total ৳{booking.total_price.toLocaleString()}
                    </p>
                    <p className="text-base font-extrabold text-primary">
                      Paid: ৳{paidAmount.toLocaleString()}
                    </p>
                    {dueAmount > 0 && booking.status === "confirmed" && (
                      <p className="text-xs text-base-content/70">
                        Due at venue: ৳{dueAmount.toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {canPay && (
                      <button
                        type="button"
                        disabled={isPaying || isBusy}
                        onClick={() => handleResumePayment(booking._id)}
                        className="btn btn-primary btn-sm gap-1"
                      >
                        {isPaying ? (
                          <span className="loading loading-spinner loading-xs" />
                        ) : (
                          <MdPayment className="h-4 w-4" />
                        )}
                        Pay ৳{advanceAmount.toLocaleString()}
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        disabled={isBusy || isPaying}
                        onClick={() => handleCancelBooking(booking._id)}
                        className="btn btn-outline btn-error btn-sm gap-1"
                      >
                        {isBusy ? (
                          <span className="loading loading-spinner loading-xs" />
                        ) : (
                          <MdClose className="h-4 w-4" />
                        )}
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-3 text-sm">
              <span className="text-base-content/70">
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} total)
              </span>
              <div className="join">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn btn-sm join-item border border-base-300 bg-base-100"
                >
                  <MdChevronLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  className="btn btn-sm join-item border border-base-300 bg-base-100"
                >
                  Next
                  <MdChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
