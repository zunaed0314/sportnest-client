import Link from "next/link";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import { facilitiesApi } from "@/lib/api";
import { FacilityCard } from "@/components/facilities/FacilityCard";
import {
  FACILITY_TYPES,
  type Facility,
  type FacilitySort,
  type FacilityType,
  type PaginationMeta,
} from "@/types/api";

export type FacilitiesSearchParams = Promise<{
  search?: string;
  facility_type?: string;
  min_price?: string;
  max_price?: string;
  sort?: string;
  page?: string;
}>;

type FacilitiesListProps = {
  searchParams: FacilitiesSearchParams;
};

export function FacilitiesListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-5 w-48" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="card overflow-hidden border border-base-300 bg-base-100"
          >
            <div className="skeleton aspect-16/10 w-full rounded-none" />
            <div className="card-body gap-3 p-5">
              <div className="skeleton h-5 w-2/3" />
              <div className="skeleton h-4 w-1/2" />
              <div className="skeleton h-10 w-full" />
              <div className="flex items-center justify-between pt-2">
                <div className="skeleton h-6 w-24" />
                <div className="skeleton h-8 w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function parseTypes(raw?: string): FacilityType[] | undefined {
  if (!raw) return undefined;
  const validSet = new Set<string>(FACILITY_TYPES);
  const matched = raw
    .split(",")
    .map((item) => item.trim())
    .filter((item): item is FacilityType => validSet.has(item));
  return matched.length > 0 ? matched : undefined;
}

function parseSort(raw?: string): FacilitySort | undefined {
  if (
    raw === "newest" ||
    raw === "popular" ||
    raw === "price_asc" ||
    raw === "price_desc"
  ) {
    return raw;
  }
  return undefined;
}

function parsePositiveNumber(raw?: string): number | undefined {
  if (!raw) return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function buildPageHref(
  resolved: Awaited<FacilitiesSearchParams>,
  targetPage: number,
): string {
  const params = new URLSearchParams();
  if (resolved.search) params.set("search", resolved.search);
  if (resolved.facility_type) {
    params.set("facility_type", resolved.facility_type);
  }
  if (resolved.min_price) params.set("min_price", resolved.min_price);
  if (resolved.max_price) params.set("max_price", resolved.max_price);
  if (resolved.sort) params.set("sort", resolved.sort);
  if (targetPage > 1) params.set("page", String(targetPage));

  const query = params.toString();
  return query ? `/facilities?${query}` : "/facilities";
}

export async function FacilitiesList({ searchParams }: FacilitiesListProps) {
  const resolved = await searchParams;

  const page = Math.max(1, parsePositiveNumber(resolved.page) ?? 1);
  const limit = 9;

  let facilities: Facility[] | null = null;
  let pagination: PaginationMeta | null = null;

  try {
    const response = await facilitiesApi.list({
      search: resolved.search?.trim() || undefined,
      facility_type: parseTypes(resolved.facility_type),
      min_price: parsePositiveNumber(resolved.min_price),
      max_price: parsePositiveNumber(resolved.max_price),
      sort: parseSort(resolved.sort),
      page,
      limit,
    });

    facilities = response.data;
    pagination = response.pagination;
  } catch {
    facilities = null;
  }

  if (facilities === null || pagination === null) {
    return (
      <div role="alert" className="alert alert-warning">
        <span>
          Could not load facilities right now. Check that your SportNest Express
          server is running on port 5006.
        </span>
      </div>
    );
  }

  if (facilities.length === 0) {
    return (
      <div className="rounded-box border border-base-300 bg-base-200 px-6 py-14 text-center">
        <h2 className="text-lg font-semibold">No matching venues found</h2>
        <p className="mt-1 text-sm text-base-content/70">
          Try widening your price range, clearing a sport filter, or searching a
          different neighborhood.
        </p>
        <Link href="/facilities" className="btn btn-primary btn-sm mt-5">
          Reset All Filters
        </Link>
      </div>
    );
  }

  const startItem = (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-base-content/70">
        <p>
          Showing{" "}
          <span className="font-semibold text-base-content">
            {startItem}–{endItem}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-base-content">
            {pagination.total}
          </span>{" "}
          venues
        </p>
        <p>
          Page {pagination.page} of {Math.max(1, pagination.totalPages)}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {facilities.map((facility) => (
          <FacilityCard key={facility._id} facility={facility} />
        ))}
      </div>

      {pagination.totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center pt-2"
        >
          <div className="join">
            {pagination.page > 1 ? (
              <Link
                href={buildPageHref(resolved, pagination.page - 1)}
                className="btn btn-sm join-item border border-base-300 bg-base-100"
              >
                <MdChevronLeft className="h-4 w-4" />
                Prev
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="btn btn-sm join-item border border-base-300 bg-base-100"
              >
                <MdChevronLeft className="h-4 w-4" />
                Prev
              </button>
            )}

            {Array.from(
              { length: pagination.totalPages },
              (_, idx) => idx + 1,
            ).map((pageNum) => (
              <Link
                key={pageNum}
                href={buildPageHref(resolved, pageNum)}
                className={
                  pageNum === pagination.page
                    ? "btn btn-sm join-item border-0 bg-selected text-selected-content"
                    : "btn btn-sm join-item border border-base-300 bg-base-100"
                }
              >
                {pageNum}
              </Link>
            ))}

            {pagination.page < pagination.totalPages ? (
              <Link
                href={buildPageHref(resolved, pagination.page + 1)}
                className="btn btn-sm join-item border border-base-300 bg-base-100"
              >
                Next
                <MdChevronRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="btn btn-sm join-item border border-base-300 bg-base-100"
              >
                Next
                <MdChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
