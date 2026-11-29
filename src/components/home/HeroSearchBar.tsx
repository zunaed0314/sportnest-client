"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Magnifier } from "@gravity-ui/icons";
import { FACILITY_TYPES } from "@/types/api";

export function HeroSearchBar() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [facilityType, setFacilityType] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams();
    const trimmedSearch = search.trim();

    if (trimmedSearch) {
      params.set("search", trimmedSearch);
    }

    if (facilityType) {
      params.set("facility_type", facilityType);
    }

    const query = params.toString();
    router.push(query ? `/facilities?${query}` : "/facilities");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 rounded-box border border-border-custom bg-base-100 p-3 text-base-content shadow-sm"
    >
      <div className="grid gap-2.5 sm:grid-cols-[1fr_190px_auto]">
        <label className="input input-bordered flex w-full items-center gap-2 bg-base-100">
          <Magnifier className="h-4 w-4 shrink-0 text-base-content/50" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search area or venue (e.g. Dhanmondi, Banani)"
            aria-label="Search venue name or location"
            className="w-full"
          />
        </label>

        <select
          value={facilityType}
          onChange={(e) => setFacilityType(e.target.value)}
          aria-label="Filter by sport type"
          className="select select-bordered w-full bg-base-100"
        >
          <option value="">All Sports</option>
          {FACILITY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <button type="submit" className="btn btn-primary w-full sm:w-auto">
          Find Venues
        </button>
      </div>
    </form>
  );
}
