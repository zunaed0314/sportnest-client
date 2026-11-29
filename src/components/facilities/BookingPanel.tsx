"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Calendar, CircleCheck, Clock } from "@gravity-ui/icons";
import { useSession } from "@/lib/auth-client";
import { useRole } from "@/components/providers/RoleProvider";
import { ApiError, bookingsApi } from "@/lib/api";
import { withAuthRetry } from "@/lib/express-auth-sync";
import type { Facility } from "@/types/api";

type BookingPanelProps = {
  facility: Facility;
};

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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

function estimateSlotHours(slot: string): number {
  const parts = slot.split("-");
  if (parts.length !== 2) return 1;

  const start = parseMinutes(parts[0]);
  const end = parseMinutes(parts[1]);

  if (start === null || end === null || end <= start) return 1;
  return Number(((end - start) / 60).toFixed(2));
}

export function BookingPanel({ facility }: BookingPanelProps) {
  const { data: session, isPending: isSessionPending } = useSession();
  const { isAdmin } = useRole();

  const [today] = useState<string>(() => getTodayDateString());
  const [bookingDate, setBookingDate] = useState<string>(() =>
    getTodayDateString(),
  );
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadedDate, setLoadedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastBookedSummary, setLastBookedSummary] = useState<{
    date: string;
    slot: string;
    totalPrice: number;
  } | null>(null);

  const isLoadingSlots = loadedDate !== bookingDate;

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
  const estimatedTotal = Math.round(estimatedHours * facility.price_per_hour);

  const handleDateChange = (nextDate: string) => {
    setBookingDate(nextDate);
    setSelectedSlot("");
    setLastBookedSummary(null);
  };

  const handleBookSlot = async () => {
    if (!selectedSlot) {
      toast.error("Select an available time slot first.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await withAuthRetry(() =>
        bookingsApi.create({
          facility_id: facility._id,
          booking_date: bookingDate,
          time_slot: selectedSlot,
        }),
      );

      toast.success("Booking submitted! Track it in your dashboard.");
      setBookedSlots((prev) =>
        prev.includes(selectedSlot) ? prev : [...prev, selectedSlot],
      );
      setLastBookedSummary({
        date: response.data.booking_date,
        slot: response.data.time_slot,
        totalPrice: response.data.total_price,
      });
      setSelectedSlot("");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not complete booking. Please try again.";
      toast.error(message);
    } finally {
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
        <span className="badge badge-outline badge-sm">
          {facility.available_slots.length} slots/day
        </span>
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
            const isSelected = selectedSlot === slot;

            return (
              <button
                key={slot}
                type="button"
                disabled={isBooked || isLoadingSlots}
                onClick={() => setSelectedSlot(slot)}
                className={
                  isBooked
                    ? "btn btn-sm justify-between border border-base-300 bg-base-200 text-base-content/40 line-through"
                    : isSelected
                      ? "btn btn-sm justify-between border-0 bg-selected text-selected-content"
                      : "btn btn-sm justify-between border border-base-300 bg-base-100 text-base-content hover:border-primary"
                }
              >
                <span>{slot}</span>
                <span className="text-xs font-medium">
                  {isBooked ? "Booked" : isSelected ? "Selected" : "Open"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Summary */}
      {selectedSlot && (
        <div className="mt-5 rounded-lg border border-base-300 bg-base-200 p-3.5 text-sm">
          <div className="flex justify-between">
            <span className="text-base-content/70">Date</span>
            <span className="font-medium">{bookingDate}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-base-content/70">Slot</span>
            <span className="font-medium">{selectedSlot}</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-base-300 pt-2 font-bold">
            <span>Estimated Total ({estimatedHours} hr)</span>
            <span className="text-primary">
              ৳{estimatedTotal.toLocaleString()}
            </span>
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
          <button
            type="button"
            disabled={!selectedSlot || isSubmitting || isLoadingSlots}
            onClick={handleBookSlot}
            className="btn btn-primary w-full"
          >
            {isSubmitting ? (
              <span className="loading loading-spinner loading-sm" />
            ) : selectedSlot ? (
              "Confirm Booking Request"
            ) : (
              "Select a Slot to Book"
            )}
          </button>
        )}
      </div>

      {/* Confirmation Notice */}
      {lastBookedSummary && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-success bg-base-200 p-3.5 text-sm"
        >
          <p className="flex items-center gap-1.5 font-semibold text-success">
            <CircleCheck className="h-4 w-4 shrink-0" />
            Booking Request Created
          </p>
          <p className="mt-1 text-xs text-base-content/80">
            {lastBookedSummary.date} • {lastBookedSummary.slot} • ৳
            {lastBookedSummary.totalPrice.toLocaleString()}
          </p>
          <Link
            href="/dashboard"
            className="link link-primary mt-2 inline-block text-xs font-semibold"
          >
            View in My Dashboard →
          </Link>
        </div>
      )}
    </aside>
  );
}
