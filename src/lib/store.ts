"use client";

import { useSyncExternalStore } from "react";
import { addDays, at, fmtShortDate, fmtTime, nextWeekday, todayISO, weekdayOf } from "./dates";
import type {
  AppState,
  Booking,
  Club,
  MemberType,
  Occurrence,
  OccurrenceOverrides,
  Payment,
  Series,
  User,
  Venue,
} from "./types";

// ---------------------------------------------------------------------------
// Storage. The demo keeps everything in this browser's localStorage, so each
// visitor gets their own sandbox. Going live swaps this module for a database.
// ---------------------------------------------------------------------------

const KEY = "club-sessions-v1";
const VERSION = 1;

export function emptyState(): AppState {
  return {
    version: VERSION,
    club: null,
    venues: [],
    series: [],
    occurrences: [],
    users: [],
    bookings: [],
    waitlist: [],
    payments: [],
    notices: [],
    credit: {},
    currentUserId: null,
  };
}

let state: AppState | null = null;
const listeners = new Set<() => void>();

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === VERSION) {
        ensureOccurrences(parsed);
        return parsed;
      }
    }
  } catch {
    // corrupt or unavailable storage: start fresh
  }
  return emptyState();
}

function persist(s: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    alert("This browser's storage is full. Try a smaller picture, or reset the demo in Admin → Settings.");
  }
}

export function getState(): AppState {
  if (!state) state = load();
  return state;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load();
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

/** The app state, or null while rendering on the server / before hydration. */
export function useApp(): AppState | null {
  return useSyncExternalStore(subscribe, getState, () => null);
}

/** Apply a change to a copy of the state, save it and re-render. */
export function act<R>(fn: (s: AppState) => R): R {
  const next = structuredClone(getState());
  const result = fn(next);
  state = next;
  persist(next);
  listeners.forEach((l) => l());
  return result;
}

export function replaceState(next: AppState) {
  ensureOccurrences(next);
  state = next;
  persist(next);
  listeners.forEach((l) => l());
}

export const uid = () => Math.random().toString(36).slice(2, 10);

// ---------------------------------------------------------------------------
// Money
// ---------------------------------------------------------------------------

export function money(p: number): string {
  return (p / 100).toLocaleString("en-GB", { style: "currency", currency: "GBP" });
}

/** Stripe's standard UK card rate: 1.5% + 20p per successful charge. */
export function cardFee(amount: number): number {
  return amount > 0 ? Math.round(amount * 0.015) + 20 : 0;
}

// ---------------------------------------------------------------------------
// Sessions (a recurring "series" produces one "occurrence" per week)
// ---------------------------------------------------------------------------

export function occurrenceId(seriesId: string, date: string) {
  return `${seriesId}_${date}`;
}

/** Make sure every active series has its next `weeksAhead` weeks of sessions. */
export function ensureOccurrences(s: AppState) {
  const today = todayISO();
  for (const series of s.series) {
    // drop future sessions that no longer match the series day and have no bookings
    s.occurrences = s.occurrences.filter((o) => {
      if (o.seriesId !== series.id || o.date < today) return true;
      const hasBookings = s.bookings.some((b) => b.occurrenceId === o.id);
      if (hasBookings) return true;
      return series.active && weekdayOf(o.date) === series.weekday;
    });
    if (!series.active) continue;
    const from = series.startDate > today ? series.startDate : today;
    let date = nextWeekday(from, series.weekday);
    for (let i = 0; i < series.weeksAhead; i++) {
      const id = occurrenceId(series.id, date);
      if (!s.occurrences.some((o) => o.id === id)) {
        s.occurrences.push({ id, seriesId: series.id, date, overrides: {} });
      }
      date = addDays(date, 7);
    }
  }
  s.occurrences.sort((a, b) => (a.date + a.seriesId).localeCompare(b.date + b.seriesId));
}

export interface SessionView {
  id: string;
  occ: Occurrence;
  series: Series;
  date: string;
  title: string;
  description: string;
  image?: string;
  start: string;
  end: string;
  venue: Venue | undefined;
  capacity: number;
  note?: string;
  cancelled?: { reason: string; at: number };
  booked: Booking[];
  spaces: number;
  startsAt: Date;
  past: boolean;
}

export function view(s: AppState, occ: Occurrence): SessionView | null {
  const series = s.series.find((x) => x.id === occ.seriesId);
  if (!series) return null;
  const o = occ.overrides;
  const capacity = o.capacity ?? series.capacity;
  const booked = s.bookings.filter((b) => b.occurrenceId === occ.id && b.status === "booked");
  const start = o.start ?? series.start;
  const startsAt = at(occ.date, start);
  return {
    id: occ.id,
    occ,
    series,
    date: occ.date,
    title: o.title ?? series.title,
    description: o.description ?? series.description,
    image: series.image,
    start,
    end: o.end ?? series.end,
    venue: s.venues.find((v) => v.id === (o.venueId ?? series.venueId)),
    capacity,
    note: o.note,
    cancelled: occ.cancelled,
    booked,
    spaces: Math.max(0, capacity - booked.length),
    startsAt,
    past: startsAt.getTime() < Date.now(),
  };
}

export function viewById(s: AppState, id: string): SessionView | null {
  const occ = s.occurrences.find((o) => o.id === id);
  return occ ? view(s, occ) : null;
}

export function upcoming(s: AppState): SessionView[] {
  return s.occurrences
    .map((o) => view(s, o))
    .filter((v): v is SessionView => !!v && !v.past)
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

export function currentUser(s: AppState): User | undefined {
  return s.users.find((u) => u.id === s.currentUserId);
}

export function priceFor(series: Series, memberType: MemberType): number {
  return series.prices[memberType];
}

export function hasHadSession(s: AppState, userId: string): boolean {
  // A free place cancelled in good time gives the free session back; a late-cancelled paid place still counts.
  return s.bookings.some((b) => b.userId === userId && (b.status === "booked" || (b.refund?.to === "none" && b.price > 0)));
}

export function myBooking(s: AppState, userId: string, occId: string): Booking | undefined {
  return s.bookings.find((b) => b.userId === userId && b.occurrenceId === occId && b.status === "booked");
}

export function refundable(s: AppState, b: Booking): boolean {
  const v = viewById(s, b.occurrenceId);
  if (!v || !s.club) return false;
  if (b.price <= 0) return false;
  // The club changed the venue or time after this player booked: full refund whatever the timing.
  if (v.occ.changedAt && v.occ.changedAt > b.createdAt) return true;
  return v.startsAt.getTime() - Date.now() >= s.club.cancelCutoffHours * 3600_000;
}

function notify(s: AppState, userId: string, text: string) {
  s.notices.unshift({ id: uid(), userId, text, createdAt: Date.now(), read: false });
}

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

export interface QuoteLine {
  occId: string;
  label: string;
  full: number;
  price: number;
  note?: string;
}

export interface Quote {
  lines: QuoteLine[];
  skipped: { occId: string; reason: string }[];
  subtotal: number;
  discount: number;
  total: number;
  creditUsed: number;
  fee: number;
  cardTotal: number;
}

export function quote(s: AppState, userId: string, occIds: string[], useCredit: boolean): Quote {
  const club = s.club!;
  const user = s.users.find((u) => u.id === userId)!;
  const lines: QuoteLine[] = [];
  const skipped: Quote["skipped"] = [];
  for (const id of occIds) {
    const v = viewById(s, id);
    if (!v) continue;
    if (v.cancelled) skipped.push({ occId: id, reason: "cancelled" });
    else if (v.past) skipped.push({ occId: id, reason: "already happened" });
    else if (myBooking(s, userId, id)) skipped.push({ occId: id, reason: "already booked" });
    else if (v.spaces <= 0) skipped.push({ occId: id, reason: "full" });
    else lines.push({ occId: id, label: `${v.title}, ${fmtShortDate(v.date)}`, full: priceFor(v.series, user.memberType), price: 0 });
  }
  lines.sort((a, b) => a.occId.slice(-10).localeCompare(b.occId.slice(-10)));
  const block = lines.length >= 2;
  let freeUsed = !club.firstSessionFree || hasHadSession(s, userId);
  for (const l of lines) {
    if (!freeUsed) {
      l.price = 0;
      l.note = "First session free";
      freeUsed = true;
    } else if (block && club.blockDiscountPct > 0) {
      l.price = Math.round((l.full * (100 - club.blockDiscountPct)) / 100);
      l.note = `${club.blockDiscountPct}% block discount`;
    } else {
      l.price = l.full;
    }
  }
  const subtotal = lines.reduce((a, l) => a + l.full, 0);
  const total = lines.reduce((a, l) => a + l.price, 0);
  const balance = s.credit[userId] ?? 0;
  const creditUsed = useCredit ? Math.min(balance, total) : 0;
  const remaining = total - creditUsed;
  const fee = remaining > 0 ? club.bookingFee : 0;
  return { lines, skipped, subtotal, discount: subtotal - total, total, creditUsed, fee, cardTotal: remaining + fee };
}

export function checkout(userId: string, occIds: string[], useCredit: boolean, cardLast4?: string): Quote {
  return act((s) => {
    const q = quote(s, userId, occIds, useCredit);
    if (q.lines.length === 0) return q;
    const now = Date.now();
    const blockId = q.lines.length > 1 ? uid() : undefined;
    // Credit is spent on the earliest weeks first, so each place knows how it was paid.
    let creditLeft = q.creditUsed;
    for (const l of q.lines) {
      const part = Math.min(creditLeft, l.price);
      creditLeft -= part;
      const method = l.price === 0 ? "free" : part === l.price ? "credit" : "card";
      s.bookings.push({
        id: uid(),
        occurrenceId: l.occId,
        userId,
        status: "booked",
        price: l.price,
        method,
        ...(method === "card" && part > 0 ? { creditPart: part } : {}),
        blockId,
        createdAt: now,
      });
      s.waitlist = s.waitlist.filter((w) => !(w.occurrenceId === l.occId && w.userId === userId));
    }
    const titles = [...new Set(q.lines.map((l) => viewById(s, l.occId)?.title))];
    const what = q.lines.length === 1 ? q.lines[0].label : `${q.lines.length} weeks of ${titles.join(" and ")}`;
    if (q.creditUsed > 0) {
      s.credit[userId] = (s.credit[userId] ?? 0) - q.creditUsed;
      s.payments.push(pay(userId, "charge", "credit", q.creditUsed, `Account credit: ${what}`));
    }
    if (q.cardTotal > 0) {
      s.payments.push(pay(userId, "charge", "card", q.cardTotal, `Card: ${what}`));
      const u = s.users.find((x) => x.id === userId);
      if (u && cardLast4) u.cardLast4 = cardLast4;
    }
    notify(s, userId, `Booked: ${what}.`);
    return q;
  });
}

function pay(userId: string, kind: Payment["kind"], method: Payment["method"], amount: number, description: string): Payment {
  return {
    id: uid(),
    userId,
    kind,
    method,
    amount,
    fee: kind === "charge" && method === "card" ? cardFee(amount) : 0,
    description,
    createdAt: Date.now(),
  };
}

function refundBooking(s: AppState, b: Booking, to: "card" | "credit" | "none", reason: string) {
  b.status = "cancelled";
  b.cancelledAt = Date.now();
  const amount = to === "none" ? 0 : b.price;
  b.refund = { to, amount, reason };
  // Whatever was paid with credit goes back as credit, even when the rest goes to the card.
  const toCredit = to === "credit" ? amount : to === "card" ? Math.min(b.creditPart ?? 0, amount) : 0;
  const toCard = amount - toCredit;
  if (toCredit > 0) {
    s.credit[b.userId] = (s.credit[b.userId] ?? 0) + toCredit;
    s.payments.push(pay(b.userId, "refund", "credit", toCredit, `Refund to account credit: ${reason}`));
  }
  if (to === "card" && toCard > 0) {
    s.payments.push(pay(b.userId, "refund", "card", toCard, `Refund to card: ${reason}`));
  }
}

function offerSpace(s: AppState, occId: string) {
  // Everyone waiting hears at once; first to book gets the place.
  const v = viewById(s, occId);
  if (!v) return;
  for (const w of s.waitlist.filter((x) => x.occurrenceId === occId))
    notify(s, w.userId, `A space opened on ${v.title} (${fmtShortDate(v.date)}). First to book gets it.`);
}

/** A player cancels their own booking. */
export function cancelMyBooking(bookingId: string, to: "card" | "credit") {
  act((s) => {
    const b = s.bookings.find((x) => x.id === bookingId);
    if (!b || b.status !== "booked") return;
    const v = viewById(s, b.occurrenceId);
    const label = `${v?.title ?? "session"} (${fmtShortDate(v?.date ?? "")})`;
    if (b.price === 0) {
      refundBooking(s, b, "none", "free place released");
      notify(s, b.userId, `Cancelled ${label}. Nothing was paid, so there's nothing to refund.`);
    } else {
      const ok = refundable(s, b);
      const dest = !ok ? "none" : b.method === "credit" ? "credit" : to;
      refundBooking(s, b, dest, ok ? "cancelled by player" : "late cancellation, no refund");
      const credit = dest === "card" ? Math.min(b.creditPart ?? 0, b.price) : 0;
      notify(
        s,
        b.userId,
        `Cancelled ${label}. ${
          dest === "none"
            ? "No refund (inside the cancellation window)."
            : dest === "credit"
              ? `${money(b.price)} added to your account credit.`
              : credit > 0
                ? `${money(b.price - credit)} refunded to your card and ${money(credit)} back to your account credit.`
                : `${money(b.price)} refunded to your card.`
        }`,
      );
    }
    offerSpace(s, b.occurrenceId);
  });
}

export function joinWaitlist(userId: string, occId: string) {
  act((s) => {
    if (!s.waitlist.some((w) => w.userId === userId && w.occurrenceId === occId))
      s.waitlist.push({ id: uid(), userId, occurrenceId: occId, createdAt: Date.now() });
  });
}

export function leaveWaitlist(userId: string, occId: string) {
  act((s) => {
    s.waitlist = s.waitlist.filter((w) => !(w.userId === userId && w.occurrenceId === occId));
  });
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export function saveClub(c: Club) {
  act((s) => {
    s.club = c;
  });
}

export function saveVenue(v: Venue) {
  act((s) => {
    const i = s.venues.findIndex((x) => x.id === v.id);
    if (i >= 0) s.venues[i] = v;
    else s.venues.push(v);
  });
}

export function deleteVenue(id: string): string | null {
  const s = getState();
  const series = s.series.filter((x) => x.venueId === id).map((x) => x.title);
  const weeks = s.occurrences.filter((o) => o.overrides.venueId === id).length;
  if (series.length || weeks)
    return `In use by ${[...series, ...(weeks ? [`${weeks} single week${weeks > 1 ? "s" : ""}`] : [])].join(", ")}. Move those first.`;
  act((st) => {
    st.venues = st.venues.filter((v) => v.id !== id);
  });
  return null;
}

export function saveSeries(series: Series) {
  act((s) => {
    const i = s.series.findIndex((x) => x.id === series.id);
    const restarting = i >= 0 && !s.series[i].active && series.active;
    if (i >= 0) s.series[i] = series;
    else s.series.push(series);
    // Restarting an ended session reopens the future weeks that ending it cancelled.
    if (restarting) {
      const today = todayISO();
      for (const o of s.occurrences)
        if (o.seriesId === series.id && o.date >= today && o.cancelled?.reason === DISCONTINUED) delete o.cancelled;
    }
    ensureOccurrences(s);
  });
}

const DISCONTINUED = "This session has been discontinued";

/** Stop a series. Future sessions with bookings are cancelled and refunded. */
export function endSeries(seriesId: string) {
  act((s) => {
    const series = s.series.find((x) => x.id === seriesId);
    if (!series) return;
    series.active = false;
    const today = todayISO();
    for (const o of s.occurrences.filter((x) => x.seriesId === seriesId && x.date >= today && !x.cancelled)) {
      cancelOcc(s, o, DISCONTINUED);
    }
    ensureOccurrences(s);
  });
}

export function updateOccurrence(id: string, overrides: OccurrenceOverrides, tellPlayers: boolean) {
  act((s) => {
    const o = s.occurrences.find((x) => x.id === id);
    if (!o) return;
    const before = view(s, o);
    o.overrides = overrides;
    const after = view(s, o);
    if (!before || !after) return;
    const changes: string[] = [];
    if (after.venue?.id !== before.venue?.id) changes.push(`now at ${after.venue?.name ?? "a new venue"}`);
    if (after.start !== before.start || after.end !== before.end) changes.push(`now ${fmtTime(after.start)}–${fmtTime(after.end)}`);
    if (changes.length) o.changedAt = Date.now();
    if (after.title !== before.title) changes.push(`renamed ${after.title}`);
    if (after.note && after.note !== before.note) changes.push(after.note);
    if (tellPlayers && changes.length) {
      const refundNote = o.changedAt && changes.some((c) => c.startsWith("now")) ? " Can't make it now? Cancel for a full refund." : "";
      for (const b of after.booked) notify(s, b.userId, `Change to ${before.title} on ${fmtShortDate(after.date)}: ${changes.join("; ")}.${refundNote}`);
    }
  });
}

function cancelOcc(s: AppState, o: Occurrence, reason: string) {
  o.cancelled = { reason, at: Date.now() };
  const v = view(s, o);
  for (const b of s.bookings.filter((x) => x.occurrenceId === o.id && x.status === "booked")) {
    const to = b.method === "free" ? "none" : b.method;
    refundBooking(s, b, to, `session cancelled: ${reason}`);
    notify(
      s,
      b.userId,
      `${v?.title} on ${fmtShortDate(v?.date ?? "")} is cancelled: ${reason}.${b.price > 0 ? ` ${money(b.price)} refunded to your ${to === "card" ? "card" : "account credit"}.` : ""}`,
    );
  }
  for (const w of s.waitlist.filter((x) => x.occurrenceId === o.id))
    notify(s, w.userId, `${v?.title} on ${fmtShortDate(v?.date ?? "")} is cancelled: ${reason}.`);
  s.waitlist = s.waitlist.filter((x) => x.occurrenceId !== o.id);
}

export function cancelOccurrence(id: string, reason: string) {
  act((s) => {
    const o = s.occurrences.find((x) => x.id === id);
    if (o && !o.cancelled) cancelOcc(s, o, reason);
  });
}

export function reinstateOccurrence(id: string) {
  act((s) => {
    const o = s.occurrences.find((x) => x.id === id);
    if (!o?.cancelled) return;
    delete o.cancelled;
    const v = view(s, o);
    const told = new Set<string>();
    for (const b of s.bookings.filter((x) => x.occurrenceId === o.id && x.refund?.reason.startsWith("session cancelled")))
      if (!told.has(b.userId)) {
        told.add(b.userId);
        notify(s, b.userId, `Good news: ${v?.title} on ${fmtShortDate(o.date)} is back on. Your refund stands, so book again if you'd like your place.`);
      }
  });
}

/** Admin removes a player from a session, refunding to account credit. */
export function adminRemoveBooking(bookingId: string) {
  act((s) => {
    const b = s.bookings.find((x) => x.id === bookingId);
    if (!b || b.status !== "booked") return;
    refundBooking(s, b, b.price > 0 ? "credit" : "none", "removed by the club");
    const v = viewById(s, b.occurrenceId);
    notify(s, b.userId, `The club removed your booking for ${v?.title} (${fmtShortDate(v?.date ?? "")}).${b.price > 0 ? ` ${money(b.price)} added to your account credit.` : ""}`);
    offerSpace(s, b.occurrenceId);
  });
}

export function setMemberType(userId: string, t: MemberType) {
  act((s) => {
    const u = s.users.find((x) => x.id === userId);
    if (u) u.memberType = t;
  });
}

export function giveCredit(userId: string, amount: number, reason: string) {
  act((s) => {
    const had = s.credit[userId] ?? 0;
    const now = Math.max(0, had + amount);
    s.credit[userId] = now;
    const change = now - had;
    if (change !== 0) notify(s, userId, `${change > 0 ? "Added" : "Removed"} ${money(Math.abs(change))} account credit: ${reason}.`);
  });
}

// ---------------------------------------------------------------------------
// Accounts (demo only: no passwords, you pick who you are)
// ---------------------------------------------------------------------------

const AVATAR_COLOURS = ["#1d4ed8", "#be185d", "#15803d", "#c2410c", "#6d28d9", "#0e7490", "#a16207", "#b91c1c"];
export const avatarColour = (i: number) => AVATAR_COLOURS[i % AVATAR_COLOURS.length];

export function signIn(userId: string | null) {
  act((s) => {
    s.currentUserId = userId;
  });
}

export function signUp(name: string, email: string, memberType: MemberType, extra: Pick<User, "emergencyContact" | "marketing"> = {}): User {
  return act((s) => {
    const u: User = {
      id: uid(),
      name,
      email,
      role: "player",
      memberType,
      joinedAt: Date.now(),
      colour: avatarColour(s.users.length),
      ...extra,
    };
    s.users.push(u);
    s.currentUserId = u.id;
    notify(s, u.id, `Welcome to ${s.club?.name}!${s.club?.firstSessionFree ? " Your first session is free." : ""}`);
    return u;
  });
}

export function markNoticesRead(userId: string) {
  act((s) => {
    for (const n of s.notices) if (n.userId === userId) n.read = true;
  });
}

export function resetAll() {
  replaceState(emptyState());
}

export function createClub(clubName: string, adminName: string, email: string) {
  act((s) => {
    s.club = {
      name: clubName,
      tagline: "",
      primary: "#1e3a8a",
      accent: "#f59e0b",
      bookingFee: 29,
      cancelCutoffHours: 24,
      firstSessionFree: true,
      blockDiscountPct: 10,
    };
    const admin: User = {
      id: uid(),
      name: adminName,
      email,
      role: "admin",
      memberType: "member",
      joinedAt: Date.now(),
      colour: avatarColour(0),
    };
    s.users.push(admin);
    s.currentUserId = admin.id;
  });
}
