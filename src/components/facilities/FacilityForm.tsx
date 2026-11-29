"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Clock, Plus } from "@gravity-ui/icons";
import { MdClose, MdVerified } from "react-icons/md";
import { useSession } from "@/lib/auth-client";
import { useRole } from "@/components/providers/RoleProvider";
import { ApiError, facilitiesApi } from "@/lib/api";
import { syncExpressAuthCookie } from "@/lib/express-auth-sync";
import {
  FACILITY_AMENITIES,
  FACILITY_TYPES,
  type CreateFacilityPayload,
  type Facility,
  type FacilityAmenity,
} from "@/types/api";
import { ImageUploader } from "@/components/facilities/ImageUploader";

const TIME_SLOT_REGEX = /^(\d{2}):(\d{2})\s*-\s*(\d{2}):(\d{2})$/;

const PRESET_SLOTS = [
  "06:00 - 07:00",
  "07:00 - 08:00",
  "08:00 - 09:00",
  "16:00 - 17:00",
  "17:00 - 18:00",
  "18:00 - 19:00",
  "19:00 - 20:00",
  "20:00 - 21:00",
  "21:00 - 22:00",
];

const DEFAULT_SELECTED_SLOTS = [
  "07:00 - 08:00",
  "17:00 - 18:00",
  "19:00 - 20:00",
];

const facilitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Facility name must be at least 3 characters.")
    .max(100, "Facility name is too long."),
  facility_type: z.enum(FACILITY_TYPES, {
    message: "Select a valid sport type.",
  }),
  location: z
    .string()
    .trim()
    .min(3, "Location must be at least 3 characters.")
    .max(150, "Location is too long."),
  price_per_hour: z
    .number({ message: "Enter a valid hourly price." })
    .min(100, "Hourly price must be at least ৳100.")
    .max(100000, "Hourly price seems too high."),
  capacity: z
    .number({ message: "Enter a valid player capacity." })
    .int("Capacity must be a whole number.")
    .min(1, "Capacity must be at least 1.")
    .max(500, "Capacity cannot exceed 500."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2000, "Description cannot exceed 2000 characters."),
});

type FacilityFormValues = z.infer<typeof facilitySchema>;

type FacilityFormProps = {
  mode: "create" | "edit";
  initialFacility?: Facility;
};

export function FacilityForm({ mode, initialFacility }: FacilityFormProps) {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();
  const { isAdmin } = useRole();

  const [coverUrl, setCoverUrl] = useState(initialFacility?.image ?? "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(() => {
    if (!initialFacility?.images) return [];
    return initialFacility.images.filter(
      (url) => url !== initialFacility.image,
    );
  });

  const [amenities, setAmenities] = useState<FacilityAmenity[]>(
    initialFacility?.amenities ?? [],
  );

  const [slots, setSlots] = useState<string[]>(
    initialFacility?.available_slots?.length
      ? initialFacility.available_slots
      : DEFAULT_SELECTED_SLOTS,
  );
  const [customSlot, setCustomSlot] = useState("");
  const [slotError, setSlotError] = useState("");

  const user = session?.user;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FacilityFormValues>({
    resolver: zodResolver(facilitySchema),
    defaultValues: initialFacility
      ? {
          name: initialFacility.name,
          facility_type: initialFacility.facility_type,
          location: initialFacility.location,
          price_per_hour: initialFacility.price_per_hour,
          capacity: initialFacility.capacity,
          description: initialFacility.description,
        }
      : {
          facility_type: "Football Turf",
          price_per_hour: 1500,
          capacity: 14,
        },
  });

  if (isSessionPending) {
    return (
      <div className="space-y-4 rounded-box border border-base-300 bg-base-100 p-6">
        <div className="skeleton h-8 w-56" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-32 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-box border border-base-300 bg-base-100 p-8 text-center">
        <h2 className="text-xl font-bold">Sign in required</h2>
        <p className="mt-2 text-sm text-base-content/70">
          Sign in as an admin to manage sports facilities.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/login" className="btn btn-primary btn-sm">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="rounded-box border border-base-300 bg-base-100 p-8 text-center">
        <h2 className="text-xl font-bold">Admin access required</h2>
        <p className="mt-2 text-sm text-base-content/70">
          Only platform admins can create or edit sports facilities. If you
          believe this is a mistake, contact SportNest support.
        </p>
        <Link href="/facilities" className="btn btn-primary btn-sm mt-5">
          Browse Facilities
        </Link>
      </div>
    );
  }

  const toggleAmenity = (amenity: FacilityAmenity) => {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((item) => item !== amenity)
        : [...prev, amenity],
    );
  };

  const togglePresetSlot = (slot: string) => {
    setSlotError("");
    setSlots((prev) =>
      prev.includes(slot)
        ? prev.filter((item) => item !== slot)
        : [...prev, slot],
    );
  };

  const handleAddCustomSlot = () => {
    const trimmed = customSlot.trim();
    if (!trimmed) return;

    const match = TIME_SLOT_REGEX.exec(trimmed);
    if (!match) {
      toast.error('Use 24-hour "HH:MM - HH:MM" format (e.g. 21:00 - 22:30).');
      return;
    }

    const normalized = `${match[1]}:${match[2]} - ${match[3]}:${match[4]}`;
    if (slots.includes(normalized)) {
      toast.error("That time slot is already added.");
      return;
    }

    setSlots((prev) => [...prev, normalized]);
    setCustomSlot("");
    setSlotError("");
  };

  const handleRemoveSlot = (slot: string) => {
    setSlots((prev) => prev.filter((item) => item !== slot));
  };

  const onSubmit = async (values: FacilityFormValues) => {
    if (!coverUrl) {
      toast.error("Upload a cover image before publishing.");
      return;
    }

    if (slots.length === 0) {
      setSlotError("Select or add at least one daily time slot.");
      return;
    }

    const combinedImages = Array.from(
      new Set([coverUrl, ...galleryUrls]),
    ).slice(0, 6);

    const payload: CreateFacilityPayload = {
      ...values,
      image: coverUrl,
      images: combinedImages,
      amenities,
      available_slots: slots,
    };

    const runMutation = () => {
      if (mode === "edit" && initialFacility) {
        return facilitiesApi.update(initialFacility._id, payload);
      }
      return facilitiesApi.create(payload);
    };

    try {
      let response;
      try {
        response = await runMutation();
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          const resynced = await syncExpressAuthCookie();
          if (resynced) {
            response = await runMutation();
          } else {
            throw err;
          }
        } else {
          throw err;
        }
      }

      toast.success(
        mode === "edit"
          ? "Facility updated successfully!"
          : "Facility listed on SportNest!",
      );

      router.push(`/facilities/${response.data._id}`);
      router.refresh();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not save facility. Please try again.";
      toast.error(message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 rounded-box border border-base-300 bg-base-100 p-6 sm:p-8"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Facility Name</legend>
          <input
            type="text"
            placeholder="e.g. Banani Floodlight Arena"
            className="input input-bordered w-full bg-base-100"
            {...register("name")}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-error">{errors.name.message}</p>
          )}
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Sport Category</legend>
          <select
            className="select select-bordered w-full bg-base-100"
            {...register("facility_type")}
          >
            {FACILITY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.facility_type && (
            <p className="mt-1 text-xs text-error">
              {errors.facility_type.message}
            </p>
          )}
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Location / Address</legend>
          <input
            type="text"
            placeholder="e.g. Road 11, Banani, Dhaka"
            className="input input-bordered w-full bg-base-100"
            {...register("location")}
          />
          {errors.location && (
            <p className="mt-1 text-xs text-error">{errors.location.message}</p>
          )}
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Hourly Rate (৳ BDT)</legend>
          <input
            type="number"
            min={100}
            step={50}
            className="input input-bordered w-full bg-base-100"
            {...register("price_per_hour", { valueAsNumber: true })}
          />
          {errors.price_per_hour && (
            <p className="mt-1 text-xs text-error">
              {errors.price_per_hour.message}
            </p>
          )}
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Max Player Capacity</legend>
          <input
            type="number"
            min={1}
            step={1}
            className="input input-bordered w-full bg-base-100"
            {...register("capacity", { valueAsNumber: true })}
          />
          {errors.capacity && (
            <p className="mt-1 text-xs text-error">{errors.capacity.message}</p>
          )}
        </fieldset>
      </div>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">
          Venue Photos (Cover + Gallery)
        </legend>
        <ImageUploader
          coverUrl={coverUrl}
          galleryUrls={galleryUrls}
          onChange={({ coverUrl: nextCover, galleryUrls: nextGallery }) => {
            setCoverUrl(nextCover);
            setGalleryUrls(nextGallery);
          }}
          maxGallery={5}
        />
        <p className="mt-2 text-xs text-base-content/60">
          The cover photo is shown on cards and search results. Gallery photos
          appear in the venue carousel.
        </p>
      </fieldset>

      <fieldset className="fieldset">
        <legend className="fieldset-legend">Venue Description</legend>
        <textarea
          rows={4}
          placeholder="Describe turf surface, lighting, parking, locker rooms, and rules..."
          className="textarea textarea-bordered w-full bg-base-100"
          {...register("description")}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-error">
            {errors.description.message}
          </p>
        )}
      </fieldset>

      <div className="space-y-3 rounded-box border border-base-300 bg-base-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            <MdVerified className="h-4 w-4 text-primary" />
            Venue Amenities ({amenities.length} selected)
          </span>
          <span className="text-xs text-base-content/60">
            Select features available at this venue
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {FACILITY_AMENITIES.map((amenity) => {
            const active = amenities.includes(amenity);
            return (
              <button
                key={amenity}
                type="button"
                onClick={() => toggleAmenity(amenity)}
                className={
                  active
                    ? "btn btn-xs border-0 bg-selected text-selected-content"
                    : "btn btn-xs border border-base-300 bg-base-100 text-base-content hover:border-primary"
                }
              >
                {amenity}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 rounded-box border border-base-300 bg-base-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            <Clock className="h-4 w-4 text-primary" />
            Daily Available Slots ({slots.length} selected)
          </span>
          <span className="text-xs text-base-content/60">
            24-hour format (HH:MM - HH:MM)
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_SLOTS.map((slot) => {
            const active = slots.includes(slot);
            return (
              <button
                key={slot}
                type="button"
                onClick={() => togglePresetSlot(slot)}
                className={
                  active
                    ? "btn btn-xs border-0 bg-selected text-selected-content"
                    : "btn btn-xs border border-base-300 bg-base-100 text-base-content hover:border-primary"
                }
              >
                {slot}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <input
            type="text"
            value={customSlot}
            onChange={(e) => setCustomSlot(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddCustomSlot();
              }
            }}
            placeholder="Custom 24h slot (e.g. 21:30 - 23:00)"
            className="input input-bordered input-sm flex-1 bg-base-100"
          />
          <button
            type="button"
            onClick={handleAddCustomSlot}
            className="btn btn-outline btn-sm gap-1"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Slot
          </button>
        </div>

        {slots.length > 0 && (
          <div className="flex flex-wrap gap-2 border-t border-base-300 pt-3">
            {slots.map((slot) => (
              <span
                key={slot}
                className="badge badge-md gap-1.5 border border-base-300 bg-base-100 py-3 text-base-content"
              >
                {slot}
                <button
                  type="button"
                  onClick={() => handleRemoveSlot(slot)}
                  aria-label={`Remove ${slot}`}
                  className="text-base-content/60 hover:text-error"
                >
                  <MdClose className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        {slotError && <p className="text-xs text-error">{slotError}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-base-300 pt-5">
        <Link href="/admin" className="btn btn-ghost btn-sm">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary"
        >
          {isSubmitting ? (
            <span className="loading loading-spinner loading-sm" />
          ) : mode === "edit" ? (
            "Save Changes"
          ) : (
            "Publish Facility"
          )}
        </button>
      </div>
    </form>
  );
}
