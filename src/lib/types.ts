// All money is in pence. All dates are local "YYYY-MM-DD", times "HH:MM".

export type MemberType = "non-member" | "member" | "student" | "junior";
export const MEMBER_TYPES: MemberType[] = ["non-member", "member", "student", "junior"];
export const MEMBER_LABEL: Record<MemberType, string> = {
  "non-member": "Non-member",
  member: "Member",
  student: "Student",
  junior: "Junior",
};

export type Prices = Record<MemberType, number>;

export interface Club {
  name: string;
  tagline: string;
  primary: string; // main brand colour (headers, buttons)
  accent: string; // highlight colour
  website?: string;
  email?: string;
  bookingFee: number; // added once per card checkout, pence
  cancelCutoffHours: number; // cancel at least this long before start for a refund
  firstSessionFree: boolean;
  blockDiscountPct: number; // discount when booking several weeks in one go
  isDemo?: boolean;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  postcode: string;
}

export interface Series {
  id: string;
  title: string;
  description: string;
  image?: string; // data URL
  weekday: number; // 0 = Sunday
  start: string;
  end: string;
  venueId: string;
  capacity: number;
  prices: Prices;
  ability: string;
  gender: string;
  minAge: number;
  maxAge?: number;
  startDate: string;
  weeksAhead: number; // how many weeks of sessions are open for booking
  active: boolean;
}

export interface OccurrenceOverrides {
  title?: string;
  description?: string;
  start?: string;
  end?: string;
  venueId?: string;
  capacity?: number;
  note?: string; // shown prominently, e.g. "Venue change this week"
}

export interface Occurrence {
  id: string;
  seriesId: string;
  date: string;
  overrides: OccurrenceOverrides;
  cancelled?: { reason: string; at: number };
  /** When the club last changed the venue or times of this week. Players booked before then can cancel for a refund at any time. */
  changedAt?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "player";
  memberType: MemberType;
  joinedAt: number;
  cardLast4?: string;
  colour: string; // avatar colour
  emergencyContact?: string;
  marketing?: boolean;
}

export type PayMethod = "card" | "credit" | "free";

export interface Booking {
  id: string;
  occurrenceId: string;
  userId: string;
  status: "booked" | "cancelled";
  price: number; // what this place cost (after discounts), pence
  method: PayMethod;
  blockId?: string;
  /** Part of a card-paid place that was covered by account credit; it always goes back as credit. */
  creditPart?: number;
  createdAt: number;
  cancelledAt?: number;
  refund?: { to: "card" | "credit" | "none"; amount: number; reason: string };
}

export interface WaitlistEntry {
  id: string;
  occurrenceId: string;
  userId: string;
  createdAt: number;
}

export interface Payment {
  id: string;
  userId: string;
  kind: "charge" | "refund";
  method: "card" | "credit";
  amount: number; // positive pence
  fee: number; // estimated card processing fee the club pays, pence
  description: string;
  createdAt: number;
}

export interface Notice {
  id: string;
  userId: string;
  text: string;
  createdAt: number;
  read: boolean;
}

export interface AppState {
  version: number;
  club: Club | null;
  venues: Venue[];
  series: Series[];
  occurrences: Occurrence[];
  users: User[];
  bookings: Booking[];
  waitlist: WaitlistEntry[];
  payments: Payment[];
  notices: Notice[];
  credit: Record<string, number>; // account credit per user, pence
  currentUserId: string | null;
}
