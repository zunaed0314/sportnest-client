import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, Persons } from "@gravity-ui/icons";
import type { Facility } from "@/types/api";

type FacilityCardProps = {
  facility: Facility;
};

export function FacilityCard({ facility }: FacilityCardProps) {
  return (
    <article className="card overflow-hidden border border-base-300 bg-base-100 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <figure className="relative aspect-16/10 w-full bg-base-200">
        <Image
          src={facility.image}
          alt={facility.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover"
        />
        <span className="badge badge-primary badge-sm absolute top-3 left-3 shadow">
          {facility.facility_type}
        </span>
      </figure>

      <div className="card-body gap-3 p-5">
        <div>
          <h3 className="card-title line-clamp-1 text-lg">{facility.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-base-content/70">
            <MapPin className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">{facility.location}</span>
          </p>
        </div>

        <p className="line-clamp-2 text-sm text-base-content/70">
          {facility.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 text-xs text-base-content/65">
          <span className="inline-flex items-center gap-1">
            <Persons className="h-3.5 w-3.5" />
            Up to {facility.capacity}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {facility.available_slots.length} daily slots
          </span>
        </div>

        <div className="divider my-0" />

        <div className="card-actions items-center justify-between">
          <div>
            <span className="text-lg font-bold text-primary">
              ৳{facility.price_per_hour.toLocaleString()}
            </span>
            <span className="text-xs text-base-content/60"> / hour</span>
          </div>

          <Link
            href={`/facilities/${facility._id}`}
            className="btn btn-primary btn-sm"
          >
            View &amp; Book
          </Link>
        </div>
      </div>
    </article>
  );
}
