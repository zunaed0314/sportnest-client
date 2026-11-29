"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Magnifier } from "@gravity-ui/icons";
import { MdClose, MdTune } from "react-icons/md";
import {
  FACILITY_TYPES,
  type FacilitySort,
  type FacilityType,
} from "@/types/api";

const SORT_OPTIONS: Array<{ value: FacilitySort; label: string }> = [
  { value: "newest", label: "Newest First" },
  { value: "popular", label: "Most Popular" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

function parseFacilityTypes(raw: string | null): FacilityType[] {
  if (!raw) return [];
  const validSet = new Set<string>(FACILITY_TYPES);
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item): item is FacilityType => validSet.has(item));
}

function parseSort(raw: string | null): FacilitySort {
  if (
    raw === "newest" ||
    raw === "popular" ||
    raw === "price_asc" ||
    raw === "price_desc"
  ) {
    return raw;
  }
  return "newest";
}

type FiltersFormProps = {
  initialSearch: string;
  initialTypes: FacilityType[];
  initialMinPrice: string;
  initialMaxPrice: string;
  initialSort: FacilitySort;
};

function FiltersForm({
  initialSearch,
  initialTypes,
  initialMinPrice,
  initialMaxPrice,
  initialSort,
}: FiltersFormProps) {
  const router = useRouter();

  const [search, setSearch] = useState(initialSearch);
  const [selectedTypes, setSelectedTypes] =
    useState<FacilityType[]>(initialTypes);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [sort, setSort] = useState<FacilitySort>(initialSort);

  const pushParams = (overrides?: {
    search?: string;
    types?: FacilityType[];
    minPrice?: string;
    maxPrice?: string;
    sort?: FacilitySort;
  }) => {
    const nextSearch = (overrides?.search ?? search).trim();
    const nextTypes = overrides?.types ?? selectedTypes;
    const nextMin = (overrides?.minPrice ?? minPrice).trim();
    const nextMax = (overrides?.maxPrice ?? maxPrice).trim();
    const nextSort = overrides?.sort ?? sort;

    const params = new URLSearchParams();
    if (nextSearch) params.set("search", nextSearch);
    if (nextTypes.length > 0) params.set("facility_type", nextTypes.join(","));
    if (nextMin) params.set("min_price", nextMin);
    if (nextMax) params.set("max_price", nextMax);
    if (nextSort && nextSort !== "newest") params.set("sort", nextSort);

    const query = params.toString();
    router.push(query ? `/facilities?${query}` : "/facilities");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    pushParams();
  };

  const toggleType = (type: FacilityType) => {
    const nextTypes = selectedTypes.includes(type)
      ? selectedTypes.filter((item) => item !== type)
      : [...selectedTypes, type];

    setSelectedTypes(nextTypes);
    pushParams({ types: nextTypes });
  };

  const handleSortChange = (nextSort: FacilitySort) => {
    setSort(nextSort);
    pushParams({ sort: nextSort });
  };

  const handleReset = () => {
    setSearch("");
    setSelectedTypes([]);
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    router.push("/facilities");
  };

  const hasActiveFilters = Boolean(
    search.trim() ||
    selectedTypes.length > 0 ||
    minPrice.trim() ||
    maxPrice.trim() ||
    sort !== "newest",
  );

  return (
    <div className="rounded-box border border-base-300 bg-base-100 p-4 sm:p-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Top Row: Search + Price Range + Sort + Apply */}
        <div className="grid gap-3 md:grid-cols-12">
          <label className="input input-bordered flex w-full items-center gap-2 bg-base-100 md:col-span-5">
            <Magnifier className="h-4 w-4 shrink-0 text-base-content/50" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search venue name or area..."
              aria-label="Search facilities"
              className="w-full"
            />
          </label>

          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min ৳/hr"
            aria-label="Minimum hourly price"
            className="input input-bordered w-full bg-base-100 md:col-span-2"
          />

          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ৳/hr"
            aria-label="Maximum hourly price"
            className="input input-bordered w-full bg-base-100 md:col-span-2"
          />

          <select
            value={sort}
            onChange={(e) => handleSortChange(e.target.value as FacilitySort)}
            aria-label="Sort facilities"
            className="select select-bordered w-full bg-base-100 md:col-span-2"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="btn btn-primary w-full md:col-span-1"
          >
            Go
          </button>
        </div>

        {/* Sport Type Chips */}
        <div className="flex flex-wrap items-center gap-2 border-t border-base-300 pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/60">
            <MdTune className="h-4 w-4" />
            Sports:
          </span>

          {FACILITY_TYPES.map((type) => {
            const active = selectedTypes.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => toggleType(type)}
                className={
                  active
                    ? "btn btn-xs border-0 bg-selected text-selected-content"
                    : "btn btn-xs border border-base-300 bg-base-200 text-base-content hover:border-primary"
                }
              >
                {type}
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-ghost btn-xs ml-auto gap-1 text-error"
            >
              <MdClose className="h-3.5 w-3.5" />
              Clear all
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export function FacilityFilters() {
  const searchParams = useSearchParams();
  const key = searchParams.toString();

  return (
    <FiltersForm
      key={key}
      initialSearch={searchParams.get("search") ?? ""}
      initialTypes={parseFacilityTypes(searchParams.get("facility_type"))}
      initialMinPrice={searchParams.get("min_price") ?? ""}
      initialMaxPrice={searchParams.get("max_price") ?? ""}
      initialSort={parseSort(searchParams.get("sort"))}
    />
  );
}
