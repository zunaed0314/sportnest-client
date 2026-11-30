export const FACILITY_TYPES = [
  "Football Turf",
  "Cricket Pitch",
  "Badminton Court",
  "Basketball Court",
  "Tennis Court",
  "Swimming Pool",
  "Indoor Arena",
  "Gym & Fitness",
] as const;

export type FacilityType = (typeof FACILITY_TYPES)[number];

export const FACILITY_AMENITIES = [
  "Floodlights",
  "Parking",
  "Locker Room",
  "Drinking Water",
  "Washroom",
  "First Aid",
  "Air Conditioning",
  "Equipment Rental",
  "Spectator Seating",
  "Wi-Fi",
] as const;

export type FacilityAmenity = (typeof FACILITY_AMENITIES)[number];

export type BookingStatus =
  | "pending_payment"
  | "pending"
  | "confirmed"
  | "cancelled"
  | "expired";

export type PaymentStatus =
  | "unpaid"
  | "advance_paid"
  | "paid"
  | "failed"
  | "cancelled"
  | "expired";

export type FacilitySort = "newest" | "price_asc" | "price_desc" | "popular";

export type UserRole = "user" | "admin";

export type AuthUser = {
  id: string;
  email: string;
  name?: string;
  role?: UserRole;
};

export type Facility = {
  _id: string;
  name: string;
  facility_type: FacilityType;
  image: string;
  images?: string[];
  amenities?: FacilityAmenity[];
  location: string;
  price_per_hour: number;
  capacity: number;
  available_slots: string[];
  description: string;
  owner_email: string;
  booking_count: number;
  created_at: string;
  updated_at?: string;
};

export type Booking = {
  _id: string;
  facility_id: string;
  facility_name: string;
  facility_type?: string;
  user_email: string;
  user_name?: string;
  booking_date: string;
  time_slot: string;
  hours: number;
  total_price: number;
  advance_amount?: number;
  paid_amount?: number;
  due_amount?: number;
  status: BookingStatus;
  payment_status?: PaymentStatus;
  tran_id?: string;
  bank_tran_id?: string | null;
  card_type?: string | null;
  hold_expires_at?: string;
  paid_at?: string;
  created_at: string;
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ApiResponse<T> = {
  success: true;
  data: T;
  message?: string;
};

export type PaginatedApiResponse<T> = {
  success: true;
  data: T[];
  pagination: PaginationMeta;
};

export type CreateFacilityPayload = {
  name: string;
  facility_type: FacilityType;
  image: string;
  images?: string[];
  amenities?: FacilityAmenity[];
  location: string;
  price_per_hour: number;
  capacity: number;
  available_slots: string[];
  description: string;
};

export type UpdateFacilityPayload = Partial<CreateFacilityPayload>;

export type FacilityQueryParams = {
  search?: string;
  facility_type?: FacilityType[];
  min_price?: number;
  max_price?: number;
  sort?: FacilitySort;
  page?: number;
  limit?: number;
};

export type CreateBookingPayload = {
  facility_id: string;
  booking_date: string;
  time_slot: string;
};

export type BookingQueryParams = {
  status?: BookingStatus;
  page?: number;
  limit?: number;
};

export type AdminStats = {
  window: number;
  kpis: {
    totalRevenue: number;
    dueAtVenue: number;
    pendingApprovals: number;
    confirmedBookings: number;
    activeVenues: number;
    totalBookings: number;
  };
  trend: Array<{ date: string; bookings: number; revenue: number }>;
  bySport: Array<{ sport: string; count: number; revenue: number }>;
  topVenues: Array<{
    facility_id: string;
    name: string;
    bookings: number;
    revenue: number;
  }>;
};

export type OwnerStats = {
  window: number;
  kpis: {
    totalRevenue: number;
    dueAtVenue: number;
    confirmedBookings: number;
    pendingBookings: number;
    totalFacilities: number;
  };
  topFacilities: Array<{
    facility_id: string;
    name: string;
    bookings: number;
    revenue: number;
  }>;
};

export type CustomerStats = {
  kpis: {
    upcomingMatches: number;
    totalHoursPlayed: number;
    totalSpent: number;
    dueAtVenue: number;
    totalBookings: number;
  };
  monthlyActivity: Array<{ month: string; count: number; spent: number }>;
};
