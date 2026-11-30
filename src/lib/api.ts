import type {
  AdminStats,
  ApiResponse,
  AuthUser,
  Booking,
  BookingQueryParams,
  CreateBookingPayload,
  CreateFacilityPayload,
  CustomerStats,
  Facility,
  FacilityQueryParams,
  OwnerStats,
  PaginatedApiResponse,
  UpdateFacilityPayload,
} from "@/types/api";

const SERVER_API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5006"
).replace(/\/+$/, "");

const getApiBaseUrl = (): string =>
  typeof window === "undefined" ? SERVER_API_URL : "/api/backend";

export type ApiValidationIssue = {
  path?: (string | number)[];
  message: string;
};

export type InitPaymentResponse = {
  success: true;
  url: string;
  tran_id: string;
  advance_amount: number;
};

export class ApiError extends Error {
  status: number;
  errors?: ApiValidationIssue[];

  constructor(message: string, status: number, errors?: ApiValidationIssue[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  bearerToken?: string | null;
  cache?: RequestCache;
  signal?: AbortSignal;
};

async function apiFetch<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = "GET",
    body,
    bearerToken,
    cache = "no-store",
    signal,
  } = options;

  const headers: Record<string, string> = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "include",
    cache,
    signal,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.errors,
    );
  }

  return payload as T;
}

const buildQueryString = (
  params: Record<string, string | number | string[] | undefined>,
): string => {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;

    if (Array.isArray(value)) {
      if (value.length > 0) {
        searchParams.set(key, value.join(","));
      }
    } else {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
};

export const authApi = {
  getMe: (bearerToken?: string | null) =>
    apiFetch<{ success: true; user: AuthUser }>("/auth/me", { bearerToken }),
};

export const facilitiesApi = {
  list: (params: FacilityQueryParams = {}) => {
    const query = buildQueryString({
      search: params.search,
      facility_type: params.facility_type,
      min_price: params.min_price,
      max_price: params.max_price,
      sort: params.sort,
      page: params.page,
      limit: params.limit,
    });

    return apiFetch<PaginatedApiResponse<Facility>>(`/facilities${query}`);
  },

  getById: (id: string) => apiFetch<ApiResponse<Facility>>(`/facilities/${id}`),

  getMyFacilities: (bearerToken?: string | null) =>
    apiFetch<ApiResponse<Facility[]>>("/facilities/my-facilities", {
      bearerToken,
    }),

  create: (payload: CreateFacilityPayload, bearerToken?: string | null) =>
    apiFetch<ApiResponse<Facility>>("/facilities", {
      method: "POST",
      body: payload,
      bearerToken,
    }),

  update: (
    id: string,
    payload: UpdateFacilityPayload,
    bearerToken?: string | null,
  ) =>
    apiFetch<ApiResponse<Facility>>(`/facilities/${id}`, {
      method: "PATCH",
      body: payload,
      bearerToken,
    }),

  remove: (id: string, bearerToken?: string | null) =>
    apiFetch<{ success: true; message: string }>(`/facilities/${id}`, {
      method: "DELETE",
      bearerToken,
    }),
};

export const bookingsApi = {
  create: (payload: CreateBookingPayload, bearerToken?: string | null) =>
    apiFetch<ApiResponse<Booking>>("/bookings", {
      method: "POST",
      body: payload,
      bearerToken,
    }),

  getMyBookings: (
    params: BookingQueryParams = {},
    bearerToken?: string | null,
  ) => {
    const query = buildQueryString({
      status: params.status,
      page: params.page,
      limit: params.limit,
    });

    return apiFetch<PaginatedApiResponse<Booking>>(
      `/bookings/my-bookings${query}`,
      { bearerToken },
    );
  },

  getOwnerBookings: (
    params: BookingQueryParams = {},
    bearerToken?: string | null,
  ) => {
    const query = buildQueryString({
      status: params.status,
      page: params.page,
      limit: params.limit,
    });

    return apiFetch<PaginatedApiResponse<Booking>>(
      `/bookings/owner-bookings${query}`,
      { bearerToken },
    );
  },

  getAllAdmin: (
    params: BookingQueryParams = {},
    bearerToken?: string | null,
  ) => {
    const query = buildQueryString({
      status: params.status,
      page: params.page,
      limit: params.limit,
    });

    return apiFetch<PaginatedApiResponse<Booking>>(
      `/bookings/admin/all${query}`,
      { bearerToken },
    );
  },

  getBookedSlots: (facilityId: string, bookingDate: string) => {
    const query = buildQueryString({ booking_date: bookingDate });
    return apiFetch<ApiResponse<string[]>>(
      `/bookings/booked-slots/${facilityId}${query}`,
    );
  },

  updateStatus: (
    id: string,
    status: "confirmed" | "cancelled",
    bearerToken?: string | null,
  ) =>
    apiFetch<ApiResponse<Booking>>(`/bookings/${id}/status`, {
      method: "PATCH",
      body: { status },
      bearerToken,
    }),
};

export const statsApi = {
  admin: (windowDays: 7 | 30 | 90 = 30, bearerToken?: string | null) =>
    apiFetch<{ success: true; data: AdminStats }>(
      `/stats/admin?window=${windowDays}`,
      { bearerToken },
    ),

  owner: (windowDays: 7 | 30 | 90 = 30, bearerToken?: string | null) =>
    apiFetch<{ success: true; data: OwnerStats }>(
      `/stats/owner?window=${windowDays}`,
      { bearerToken },
    ),

  customer: (bearerToken?: string | null) =>
    apiFetch<{ success: true; data: CustomerStats }>("/stats/customer", {
      bearerToken,
    }),
};

export const paymentsApi = {
  init: (bookingId: string, cusPhone?: string, bearerToken?: string | null) => {
    const cleanedPhone = cusPhone?.trim();

    return apiFetch<InitPaymentResponse>("/payments/init", {
      method: "POST",
      body: {
        booking_id: bookingId,
        ...(cleanedPhone ? { cus_phone: cleanedPhone } : {}),
      },
      bearerToken,
    });
  },
};
