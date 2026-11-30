"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Calendar, Clock } from "@gravity-ui/icons";
import { MdLock, MdPayment, MdPhone } from "react-icons/md";
import { useSession } from "@/lib/auth-client";
import { useRole } from "@/components/providers/RoleProvider";
import { ApiError, bookingsApi, paymentsApi } from "@/lib/api";
import { withAuthRetry } from "@/lib/express-auth-sync";
import type { Facility } from "@/types/api";

type BookingPanelProps = {
  facility: Facility;
};

const ADVANCE_RATE = 0.3;

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getCurrentMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

function parseMinutes(rawTime: string): number | null {
  const match = rawTime.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3]?.toUpperCase();

  if (period === "PM" && hours < 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

function isSlotPassedToday(
  slot: string,
  selectedDate: string,
  todayStr: string,
  nowMinutes: number,
): boolean {
  if (selectedDate !== todayStr) return false;
  const startRaw = slot.split("-")[0];
  if (!startRaw) return false;
  const startMinutes = parseMinutes(startRaw);
  if (startMinutes === null) return false;
  return startMinutes <= nowMinutes;
}

function estimateSlotHours(slot: string): number {
  const parts = slot.split("-");
  if (parts.length !== 2) return 1;

  const start = parseMinutes(parts[0]);
  const end = parseMinutes(parts[1]);

  if (start === null || end === null || end <= start) return 1;
  return Number(((end - start) / 60).toFixed(2));
}

function estimateAdvanceAmount(totalPrice: number): number {
  const thirtyPercent = Math.round(totalPrice * ADVANCE_RATE);
  return Math.min(totalPrice, Math.max(10, thirtyPercent));
}

export function BookingPanel({ facility }: BookingPanelProps) {
  const { data: session, isPending: isSessionPending } = useSession();
  const { isAdmin } = useRole();

  const [today] = useState<string>(() => getTodayDateString());
  const [nowMinutes, setNowMinutes] = useState<number>(() =>
    getCurrentMinutes(),
  );
  const [bookingDate, setBookingDate] = useState<string>(() =>
    getTodayDateString(),
  );
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadedDate, setLoadedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [heldBooking, setHeldBooking] = useState<{
    id: string;
    date: string;
    slot: string;
    advanceAmount: number;
  } | null>(null);

  const isLoadingSlots = loadedDate !== bookingDate;

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMinutes(getCurrentMinutes());
    }, 60_000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    bookingsApi
      .getBookedSlots(facility._id, bookingDate)
      .then((response) => {
        if (cancelled) return;
        setBookedSlots(response.data);
        setLoadedDate(bookingDate);
      })
      .catch(() => {
        if (cancelled) return;
        setBookedSlots([]);
        setLoadedDate(bookingDate);
      });

    return () => {
      cancelled = true;
    };
  }, [facility._id, bookingDate]);

  const user = session?.user;
  const isOwner =
    Boolean(user?.email) &&
    user?.email.toLowerCase() === facility.owner_email.toLowerCase();

  const estimatedHours = selectedSlot ? estimateSlotHours(selectedSlot) : 0;
  const estimatedTotal = Math.max(
    10,
    Math.round(estimatedHours * facility.price_per_hour),
  );
  const estimatedAdvance = selectedSlot
    ? estimateAdvanceAmount(estimatedTotal)
    : 0;
  const estimatedDueAtVenue = Math.max(0, estimatedTotal - estimatedAdvance);

  const handleDateChange = (nextDate: string) => {
    setBookingDate(nextDate);
    setSelectedSlot("");
    setHeldBooking(null);
  };

  const startGatewayCheckout = async (bookingId: string) => {
    const paymentRes = await withAuthRetry(() =>
      paymentsApi.init(bookingId, phone.trim() || undefined),
    );
    window.location.assign(paymentRes.url);
  };

  const handleBookAndPay = async () => {
    if (!selectedSlot) {
      toast.error("Select an available time slot first.");
      return;
    }

    setIsSubmitting(true);

    try {
      const bookingRes = await withAuthRetry(() =>
        bookingsApi.create({
          facility_id: facility._id,
          booking_date: bookingDate,
          time_slot: selectedSlot,
        }),
      );

      const created = bookingRes.data;
      const advance = created.advance_amount ?? estimatedAdvance;

      setBookedSlots((prev) =>
        prev.includes(selectedSlot) ? prev : [...prev, selectedSlot],
      );
      setHeldBooking({
        id: created._id,
        date: created.booking_date,
        slot: created.time_slot,
        advanceAmount: advance,
      });

      toast.loading("Redirecting to SSLCommerz checkout...", {
        id: "sslcz-redirect",
      });

      await startGatewayCheckout(created._id);
    } catch (err) {
      toast.dismiss("sslcz-redirect");
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not start checkout. Please try again.";
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  const handleRetryPayment = async () => {
    if (!heldBooking) return;
    setIsSubmitting(true);
    try {
      toast.loading("Redirecting to SSLCommerz checkout...", {
        id: "sslcz-redirect",
      });
      await startGatewayCheckout(heldBooking.id);
    } catch (err) {
      toast.dismiss("sslcz-redirect");
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not open payment gateway.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <aside className="rounded-box border border-base-300 bg-base-100 p-6 shadow-sm lg:sticky lg:top-24">
      <div className="flex items-baseline justify-between border-b border-base-300 pb-4">
        <div>
          <span className="text-2xl font-extrabold text-primary">
            ৳{facility.price_per_hour.toLocaleString()}
          </span>
          <span className="text-sm text-base-content/60"> / hour</span>
        </div>
        <span className="badge badge-outline badge-sm">30% advance</span>
      </div>

      {/* Date Picker */}
      <div className="mt-5">
        <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
          <Calendar className="h-4 w-4 text-primary" />
          Select Date
        </label>
        <input
          type="date"
          min={today}
          value={bookingDate}
          onChange={(e) => handleDateChange(e.target.value)}
          className="input input-bordered w-full bg-base-100"
        />
      </div>

      {/* Time Slots */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            <Clock className="h-4 w-4 text-primary" />
            Available Time Slots
          </span>
          {isLoadingSlots && (
            <span className="loading loading-spinner loading-xs text-primary" />
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {facility.available_slots.map((slot) => {
            const isBooked = bookedSlots.includes(slot);
            const isPassed = isSlotPassedToday(
              slot,
              bookingDate,
              today,
              nowMinutes,
            );
            const isUnavailable = isBooked || isPassed;
            const isSelected = selectedSlot === slot && !isUnavailable;

            return (
              <button
                key={slot}
                type="button"
                disabled={isUnavailable || isLoadingSlots}
                onClick={() => {
                  setSelectedSlot(slot);
                  setHeldBooking(null);
                }}
                className={
                  isUnavailable
                    ? "btn btn-sm justify-between border border-base-300 bg-base-200 text-base-content/40 line-through"
                    : isSelected
                      ? "btn btn-sm justify-between border-0 bg-selected text-selected-content"
                      : "btn btn-sm justify-between border border-base-300 bg-base-100 text-base-content hover:border-primary"
                }
              >
                <span>{slot}</span>
                <span className="text-xs font-medium">
                  {isBooked
                    ? "Booked"
                    : isPassed
                      ? "Passed"
                      : isSelected
                        ? "Selected"
                        : "Open"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contact Phone + Advance Price Breakdown */}
      {selectedSlot && !isOwner && user && (
        <div className="mt-5 space-y-3">
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-base-content/75">
              <MdPhone className="h-3.5 w-3.5 text-primary" />
              Phone Number (for payment receipt)
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="input input-bordered input-sm w-full bg-base-100"
            />
          </label>

          <div className="rounded-lg border border-base-300 bg-base-200 p-3.5 text-sm">
            <div className="flex justify-between">
              <span className="text-base-content/70">
                Slot Total ({estimatedHours} hr)
              </span>
              <span className="font-medium">
                ৳{estimatedTotal.toLocaleString()}
              </span>
            </div>
            <div className="mt-1.5 flex justify-between font-bold">
              <span>Advance Due Now (30%)</span>
              <span className="text-primary">
                ৳{estimatedAdvance.toLocaleString()}
              </span>
            </div>
            <div className="mt-1 flex justify-between border-t border-base-300 pt-1.5 text-xs text-base-content/70">
              <span>Pay remaining at venue</span>
              <span>৳{estimatedDueAtVenue.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Area */}
      <div className="mt-5">
        {isSessionPending ? (
          <div className="skeleton h-11 w-full rounded-btn" />
        ) : !user ? (
          <div className="space-y-2 text-center">
            <Link href="/login" className="btn btn-primary w-full">
              Sign In to Book This Slot
            </Link>
            <p className="text-xs text-base-content/60">
              Need an account?{" "}
              <Link href="/register" className="link link-primary">
                Register free
              </Link>
            </p>
          </div>
        ) : isOwner ? (
          <div className="space-y-2.5 rounded-lg border border-base-300 bg-base-200 p-4 text-sm">
            <p className="font-medium">You manage this venue.</p>
            <p className="text-xs text-base-content/70">
              Review incoming bookings or update slots and pricing from Admin.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              {isAdmin && (
                <Link
                  href={`/facilities/${facility._id}/edit`}
                  className="btn btn-primary btn-sm w-full"
                >
                  Edit Facility
                </Link>
              )}
              <Link
                href={isAdmin ? "/admin" : "/dashboard"}
                className="btn btn-outline btn-sm w-full"
              >
                {isAdmin ? "Open Admin Panel" : "Open Dashboard"}
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              disabled={!selectedSlot || isSubmitting || isLoadingSlots}
              onClick={handleBookAndPay}
              className="btn btn-primary w-full gap-1.5"
            >
              {isSubmitting ? (
                <span className="loading loading-spinner loading-sm" />
              ) : selectedSlot ? (
                <>
                  <MdPayment className="h-4 w-4" />
                  Pay ৳{estimatedAdvance.toLocaleString()} Advance &amp; Book
                </>
              ) : (
                "Select a Slot to Book"
              )}
            </button>
            <p className="flex items-center justify-center gap-1 text-[11px] text-base-content/60">
              <MdLock className="h-3 w-3" />
              Slot held for 15 mins • Secured by SSLCommerz
            </p>
          </div>
        )}
      </div>

      {/* Fallback if hold succeeded but redirect failed */}
      {heldBooking && !isSubmitting && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-warning bg-base-200 p-3.5 text-sm"
        >
          <p className="font-semibold text-warning">Slot Held for 15 Minutes</p>
          <p className="mt-1 text-xs text-base-content/80">
            {heldBooking.date} • {heldBooking.slot} • Advance: ৳
            {heldBooking.advanceAmount.toLocaleString()}
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleRetryPayment}
              className="btn btn-primary btn-xs"
            >
              Retry Checkout
            </button>
            <Link href="/dashboard" className="link link-primary text-xs">
              Open Dashboard →
            </Link>
          </div>
        </div>
      )}
    </aside>
  );
}
