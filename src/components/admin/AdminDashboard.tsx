"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { Calendar, Clock, MapPin, Persons, Plus } from "@gravity-ui/icons";
import {
  MdAttachMoney,
  MdBarChart,
  MdCheck,
  MdChevronLeft,
  MdChevronRight,
  MdClose,
  MdDeleteOutline,
  MdEdit,
  MdEventAvailable,
  MdOpenInNew,
  MdPending,
  MdStadium,
} from "react-icons/md";
import { ApiError, bookingsApi, facilitiesApi, statsApi } from "@/lib/api";
import { withAuthRetry } from "@/lib/express-auth-sync";
import type {
  AdminStats,
  Booking,
  BookingStatus,
  Facility,
  PaginationMeta,
  PaymentStatus,
} from "@/types/api";
import { KpiCard } from "./KpiCard";
import { BookingsTrendChart } from "./BookingsTrendChart";
import { SportSplitChart } from "./SportSplitChart";
import { TopVenuesChart } from "./TopVenuesChart";

type AdminTab = "analytics" | "bookings" | "venues";
type StatusFilter = "all" | BookingStatus;

const WINDOWS = [7, 30, 90] as const;
type Window = (typeof WINDOWS)[number];

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending_payment", label: "Awaiting Payment" },
  { value: "pending", label: "Pending" },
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
  advance_paid: { label: "Advance Paid", badge: "badge-outline badge-success" },
  paid: { label: "Paid in Full", badge: "badge-outline badge-success" },
  failed: { label: "Failed", badge: "badge-outline badge-error" },
  cancelled: { label: "Cancelled", badge: "badge-outline" },
  expired: { label: "Expired", badge: "badge-outline" },
};

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [windowDays, setWindowDays] = useState<Window>(30);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [venues, setVenues] = useState<Facility[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadedKey, setLoadedKey] = useState<string>("");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const requestKey = `${activeTab}|${windowDays}|${statusFilter}|${page}|${refreshTick}`;
  const isLoading = loadedKey !== requestKey;

  useEffect(() => {
    let cancelled = false;

    const loadTab = async () => {
      try {
        if (activeTab === "analytics") {
          const res = await withAuthRetry(() => statsApi.admin(windowDays));
          if (cancelled) return;
          setStats(res.data);
          setError(null);
        } else if (activeTab === "bookings") {
          const res = await withAuthRetry(() =>
            bookingsApi.getAllAdmin({
              status: statusFilter === "all" ? undefined : statusFilter,
              page,
              limit: 8,
            }),
          );
          if (cancelled) return;
          setBookings(res.data);
          setPagination(res.pagination);
          setError(null);
        } else {
          const res = await facilitiesApi.list({
            sort: "newest",
            page,
            limit: 10,
          });
          if (cancelled) return;
          setVenues(res.data);
          setPagination(res.pagination);
          setError(null);
        }
      } catch (err) {
        if (cancelled) return;
        const msg =
          err instanceof ApiError
            ? err.message
            : "Could not load admin data. Check that the API server is running.";
        setError(msg);
      } finally {
        if (!cancelled) {
          setLoadedKey(requestKey);
        }
      }
    };

    void loadTab();

    return () => {
      cancelled = true;
    };
  }, [requestKey, activeTab, windowDays, statusFilter, page]);

  const handleTabChange = (nextTab: AdminTab) => {
    setActiveTab(nextTab);
    setStatusFilter("all");
    setPage(1);
    setConfirmDeleteId(null);
  };

  const handleUpdateBookingStatus = async (
    bookingId: string,
    status: "confirmed" | "cancelled",
  ) => {
    setBusyId(bookingId);
    try {
      await withAuthRetry(() => bookingsApi.updateStatus(bookingId, status));
      toast.success(
        status === "confirmed" ? "Booking confirmed." : "Booking cancelled.",
      );
      setRefreshTick((n) => n + 1);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to update booking.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteFacility = async (facilityId: string) => {
    setBusyId(facilityId);
    try {
      await withAuthRetry(() => facilitiesApi.remove(facilityId));
      toast.success("Facility deleted.");
      setConfirmDeleteId(null);
      setRefreshTick((n) => n + 1);
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Failed to delete facility.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const tabClass = (tab: AdminTab) =>
    activeTab === tab
      ? "btn btn-sm border-0 bg-selected text-selected-content gap-1.5"
      : "btn btn-sm border border-base-300 bg-base-100 text-base-content hover:border-primary gap-1.5";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-base-300 pb-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleTabChange("analytics")}
            className={tabClass("analytics")}
          >
            <MdBarChart className="h-4 w-4" />
            Analytics
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("bookings")}
            className={tabClass("bookings")}
          >
            <MdPending className="h-4 w-4" />
            Bookings &amp; Payments
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("venues")}
            className={tabClass("venues")}
          >
            <MdStadium className="h-4 w-4" />
            Manage Venues
          </button>
        </div>

        <Link
          href="/facilities/new"
          className="btn btn-sm gap-1.5 border-0 bg-button-special text-button-special-content hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Add New Venue
        </Link>
      </div>

      {error && !isLoading && (
        <div role="alert" className="alert alert-warning">
          <span>{error}</span>
        </div>
      )}

      {/* TAB 1: ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-base-content/70">
              Platform-wide verified payments &amp; booking overview.
            </p>
            <div className="flex gap-1.5">
              {WINDOWS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWindowDays(w)}
                  className={
                    windowDays === w
                      ? "btn btn-xs border-0 bg-primary text-primary-content"
                      : "btn btn-xs border border-base-300 bg-base-100 text-base-content hover:border-primary"
                  }
                >
                  {w}d
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="skeleton h-28 rounded-box" />
                ))}
              </div>
              <div className="skeleton h-72 w-full rounded-box" />
            </div>
          ) : stats && !error ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                  label="Collected Revenue"
                  value={`৳${stats.kpis.totalRevenue.toLocaleString()}`}
                  hint={`Verified online • Last ${stats.window}d`}
                  Icon={MdAttachMoney}
                  accent="success"
                />
                <KpiCard
                  label="Pending / Holds"
                  value={stats.kpis.pendingApprovals.toLocaleString()}
                  hint="Unpaid 15m holds or pending"
                  Icon={MdPending}
                  accent="warning"
                />
                <KpiCard
                  label="Confirmed Bookings"
                  value={stats.kpis.confirmedBookings.toLocaleString()}
                  hint={`Last ${stats.window} days`}
                  Icon={MdEventAvailable}
                  accent="primary"
                />
                <KpiCard
                  label="Active Venues"
                  value={stats.kpis.activeVenues.toLocaleString()}
                  hint="Platform-wide"
                  Icon={MdStadium}
                  accent="neutral"
                />
              </div>

              <div className="grid gap-5 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <BookingsTrendChart data={stats.trend} />
                </div>
                <SportSplitChart data={stats.bySport} />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <TopVenuesChart data={stats.topVenues} />
                <div className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm">
                  <h3 className="text-sm font-bold">Payment Summary</h3>
                  <ul className="mt-3 space-y-2 text-sm text-base-content/80">
                    <li>
                      <strong>{stats.kpis.totalBookings}</strong> bookings
                      created in the last {stats.window} days.
                    </li>
                    <li>
                      <strong>
                        ৳{stats.kpis.totalRevenue.toLocaleString()}
                      </strong>{" "}
                      verified advance payments collected via SSLCommerz.
                    </li>
                    <li>
                      <strong>
                        ৳{(stats.kpis.dueAtVenue ?? 0).toLocaleString()}
                      </strong>{" "}
                      remaining balance to collect at venues.
                    </li>
                    <li>
                      <strong>{stats.kpis.pendingApprovals}</strong> active
                      unpaid holds / pending requests.
                    </li>
                  </ul>
                  {stats.kpis.pendingApprovals > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("bookings");
                        setStatusFilter("pending_payment");
                        setPage(1);
                      }}
                      className="btn btn-primary btn-sm mt-5"
                    >
                      View Active Holds ({stats.kpis.pendingApprovals})
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* TAB 2: BOOKINGS & PAYMENTS */}
      {activeTab === "bookings" && (
        <div className="space-y-4">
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

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton h-24 w-full rounded-box" />
              ))}
            </div>
          ) : !error && bookings.length === 0 ? (
            <div className="rounded-box border border-base-300 bg-base-200 px-6 py-14 text-center">
              <h3 className="text-lg font-semibold">No bookings found</h3>
              <p className="mt-1 text-sm text-base-content/70">
                Player bookings matching this filter will appear here.
              </p>
            </div>
          ) : !error ? (
            <div className="space-y-3">
              {bookings.map((booking) => {
                const isBusy = busyId === booking._id;
                const statusMeta = STATUS_META[booking.status] ?? {
                  label: booking.status,
                  badge: "badge-ghost",
                };
                const paymentMeta = booking.payment_status
                  ? PAYMENT_META[booking.payment_status]
                  : null;

                const canConfirm =
                  booking.status === "pending" ||
                  booking.status === "pending_payment";
                const canCancel =
                  booking.status !== "cancelled" &&
                  booking.status !== "expired";

                const paidAmount = booking.paid_amount ?? 0;
                const dueAmount =
                  booking.due_amount ??
                  Math.max(0, booking.total_price - paidAmount);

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
                          <span
                            className={`badge badge-xs ${paymentMeta.badge}`}
                          >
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
                        <span className="text-xs text-base-content/65">
                          Player:{" "}
                          <strong className="text-base-content">
                            {booking.user_email}
                          </strong>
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
                            Due: ৳{dueAmount.toLocaleString()}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {canConfirm && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleUpdateBookingStatus(
                                booking._id,
                                "confirmed",
                              )
                            }
                            className="btn btn-success btn-sm gap-1"
                          >
                            {isBusy ? (
                              <span className="loading loading-spinner loading-xs" />
                            ) : (
                              <MdCheck className="h-4 w-4" />
                            )}
                            Confirm
                          </button>
                        )}

                        {canCancel && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleUpdateBookingStatus(
                                booking._id,
                                "cancelled",
                              )
                            }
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
      )}

      {/* TAB 3: MANAGE VENUES */}
      {activeTab === "venues" && (
        <div className="space-y-4">
          {isLoading ? (
            <div className="grid gap-5 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-44 w-full rounded-box" />
              ))}
            </div>
          ) : !error && venues.length === 0 ? (
            <div className="rounded-box border border-base-300 bg-base-200 px-6 py-14 text-center">
              <h3 className="text-lg font-semibold">No venues listed yet</h3>
              <p className="mt-1 text-sm text-base-content/70">
                Add your first sports venue so players can start booking slots.
              </p>
              <Link
                href="/facilities/new"
                className="btn btn-primary btn-sm mt-5"
              >
                Add First Venue
              </Link>
            </div>
          ) : !error ? (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                {venues.map((facility) => {
                  const isBusy = busyId === facility._id;
                  const isConfirming = confirmDeleteId === facility._id;

                  return (
                    <article
                      key={facility._id}
                      className="overflow-hidden rounded-box border border-base-300 bg-base-100"
                    >
                      <div className="grid sm:grid-cols-12">
                        <div className="relative h-44 bg-base-200 sm:col-span-5 sm:h-full">
                          <Image
                            src={facility.image}
                            alt={facility.name}
                            fill
                            sizes="(max-width: 640px) 100vw, 240px"
                            className="object-cover"
                          />
                          <span className="badge badge-primary badge-xs absolute top-2.5 left-2.5 font-semibold">
                            {facility.facility_type}
                          </span>
                        </div>

                        <div className="flex flex-col justify-between gap-3 p-4 sm:col-span-7">
                          <div>
                            <h3 className="line-clamp-1 text-base font-bold">
                              {facility.name}
                            </h3>
                            <p className="mt-1 flex items-center gap-1 text-xs text-base-content/70">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                              <span className="truncate">
                                {facility.location}
                              </span>
                            </p>
                            <div className="mt-2 flex flex-wrap gap-3 text-xs text-base-content/70">
                              <span className="font-bold text-primary">
                                ৳{facility.price_per_hour.toLocaleString()}/hr
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Persons className="h-3.5 w-3.5" />
                                {facility.capacity}
                              </span>
                              <span>{facility.booking_count} bookings</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 border-t border-base-300 pt-3">
                            <Link
                              href={`/facilities/${facility._id}`}
                              className="btn btn-ghost btn-xs gap-1"
                            >
                              <MdOpenInNew className="h-3.5 w-3.5" />
                              View
                            </Link>
                            <Link
                              href={`/facilities/${facility._id}/edit`}
                              className="btn btn-outline btn-xs gap-1 border-base-300"
                            >
                              <MdEdit className="h-3.5 w-3.5" />
                              Edit
                            </Link>

                            {isConfirming ? (
                              <div className="ml-auto flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleDeleteFacility(facility._id)
                                  }
                                  className="btn btn-error btn-xs"
                                >
                                  {isBusy ? (
                                    <span className="loading loading-spinner loading-xs" />
                                  ) : (
                                    "Confirm"
                                  )}
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="btn btn-ghost btn-xs"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(facility._id)}
                                className="btn btn-ghost btn-xs ml-auto gap-1 text-error"
                              >
                                <MdDeleteOutline className="h-4 w-4" />
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-2 text-sm">
                  <span className="text-base-content/70">
                    Page {pagination.page} of {pagination.totalPages} (
                    {pagination.total} venues)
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
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
