"use client";

import { fmtShortDate, todayISO } from "./dates";
import { poster } from "./posters";
import { avatarColour, cardFee, emptyState, ensureOccurrences, replaceState, uid } from "./store";
import type { AppState, MemberType, Series, User } from "./types";

// Berkshire Royals demo data. Prices, venues and session times come from the
// club's own website and Sportas listing (Dec 2026). Players are made up (with a nod to the Dodgeball film).

const NAVY = "#1c2a6b";
const YELLOW = "#ffd400";

const FAKE_PLAYERS: [string, MemberType][] = [
  ["Justin Redman", "student"],
  ["Owen Dittman", "member"],
  ["Steve Pirate", "non-member"],
  ["Gordon Pibb", "member"],
  ["Dwight Baumgarten", "member"],
  ["Me'Shell Jones", "non-member"],
  ["Fran Stalinovskovich", "non-member"],
  ["White Goodman", "non-member"],
  ["Priya Nair", "student"],
  ["Kwame Asante", "member"],
  ["Rosa Delgado", "non-member"],
  ["Hannah Cole", "member"],
];

export function loadDemoClub() {
  const s: AppState = emptyState();
  s.club = {
    name: "Berkshire Royals Dodgeball Club",
    tagline: "Reading's home of dodgeball. Your first session is free.",
    primary: NAVY,
    accent: YELLOW,
    website: "https://berkshireroyalsdbc.com/",
    email: "contact@berkshireroyalsdbc.com",
    bookingFee: 29,
    cancelCutoffHours: 24,
    firstSessionFree: true,
    blockDiscountPct: 10,
    isDemo: true,
  };

  s.venues = [
    { id: "bhf", name: "Blessed Hugh Faringdon Catholic School", address: "Fawley Road, Reading", postcode: "RG30 3EP" },
    { id: "meadway", name: "Reading Meadway Sports Centre", address: "Meadway, Reading", postcode: "RG30 4BZ" },
  ];

  const adultPrices = { "non-member": 600, member: 402, student: 300, junior: 300 };
  const today = todayISO();

  const social: Series = {
    id: "social",
    title: "Social Session",
    description:
      "Regularly welcoming new players! A mix of standard games and big, fun party games, with teams balanced so everyone gets a good game.\n\n" +
      "Never played before? Great, you won't be the only one. We'll run you through everything.\n\n" +
      "Bring: yourself, clothes you can run in, and water.\n\n" +
      "Ages 16+. Your first session is free.",
    image: poster({ big: "Social", small: "Training Session", day: "Tuesdays", time: "7:30 – 9:30pm", place: "", bg: YELLOW, fg: NAVY, ball: NAVY }),
    weekday: 2,
    start: "19:30",
    end: "21:30",
    venueId: "bhf",
    capacity: 48,
    prices: adultPrices,
    ability: "Mixed ability",
    gender: "Mixed",
    minAge: 16,
    startDate: today,
    weeksAhead: 8,
    active: true,
  };

  const competitive: Series = {
    id: "competitive",
    title: "Competitive Training",
    description:
      "Structured training for players who want to compete, run by our British Dodgeball qualified coaches. Each week has its own plan: drills, tactics and match play.\n\n" +
      "Players who want to play in British Dodgeball leagues will need a British Dodgeball membership.\n\nAges 16+.",
    image: poster({ big: "Competitive", small: "Training Session", day: "Thursdays", time: "7:30 – 9:30pm", place: "", bg: NAVY, fg: "#ffffff", ball: YELLOW }),
    weekday: 4,
    start: "19:30",
    end: "21:30",
    venueId: "bhf",
    capacity: 30,
    prices: adultPrices,
    ability: "Experienced",
    gender: "Mixed",
    minAge: 16,
    startDate: today,
    weeksAhead: 8,
    active: true,
  };

  const juniors: Series = {
    id: "juniors",
    title: "Juniors",
    description:
      "Dodgeball for 11 to 16 year olds of all abilities, run in collaboration with British Dodgeball. Our organisers hold DBS checks and safeguarding qualifications.\n\n" +
      "A parent or guardian must complete the consent form before a junior's first session.",
    image: poster({ big: "Juniors", small: "Ages 11 – 16", day: "Tuesdays", time: "6 – 7pm", place: "", bg: "#0f766e", fg: "#ffffff", ball: YELLOW }),
    weekday: 2,
    start: "18:00",
    end: "19:00",
    venueId: "meadway",
    capacity: 24,
    prices: { "non-member": 300, member: 300, student: 300, junior: 300 },
    ability: "All abilities",
    gender: "Mixed",
    minAge: 11,
    maxAge: 16,
    startDate: today,
    weeksAhead: 8,
    active: true,
  };

  s.series = [social, competitive, juniors];
  ensureOccurrences(s);

  // People
  const admin: User = {
    id: "admin",
    name: "Patches O'Houlihan",
    email: "patches@example.com",
    role: "admin",
    memberType: "member",
    joinedAt: Date.now(),
    colour: "#0e7490",
  };
  const sam: User = {
    id: "sam",
    name: "Peter La Fleur",
    email: "peter@example.com",
    role: "player",
    memberType: "non-member",
    joinedAt: Date.now(),
    colour: avatarColour(3),
  };
  const alex: User = {
    id: "alex",
    name: "Kate Veatch",
    email: "kate@example.com",
    role: "player",
    memberType: "member",
    joinedAt: Date.now() - 200 * 86400_000,
    colour: avatarColour(1),
    cardLast4: "4242",
  };
  const others: User[] = FAKE_PLAYERS.map(([name, memberType], i) => ({
    id: `p${i}`,
    name,
    email: `${name.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "")}@example.com`,
    role: "player",
    memberType,
    joinedAt: Date.now() - (30 + i * 9) * 86400_000,
    colour: avatarColour(i + 4),
  }));
  s.users = [admin, sam, alex, ...others];
  s.credit = { alex: 402 };

  const occOf = (seriesId: string) => s.occurrences.filter((o) => o.seriesId === seriesId);
  const payLabel = (occId: string) => {
    const o = s.occurrences.find((x) => x.id === occId)!;
    return `${s.series.find((x) => x.id === o.seriesId)!.title} · ${fmtShortDate(o.date)}`;
  };
  const book = (occId: string, u: User, seriesPrices: Series["prices"]) => {
    const price = seriesPrices[u.memberType];
    s.bookings.push({ id: uid(), occurrenceId: occId, userId: u.id, status: "booked", price, method: "card", createdAt: Date.now() - 3 * 86400_000 });
    const total = price + 29;
    s.payments.push({ id: uid(), userId: u.id, kind: "charge", method: "card", amount: total, fee: cardFee(total), description: `Card: ${payLabel(occId)}`, createdAt: Date.now() - 3 * 86400_000 });
  };

  const [soc1, soc2] = occOf("social");
  const [comp1, comp2, , comp4] = occOf("competitive");
  const [jun1] = occOf("juniors");

  // This week's Tuesday is the Rec League meet: a one-week title change.
  soc1.overrides = { title: "Rec League", note: "Rec League meet this week: 4-a-side, teams reshuffled between games, prizes at the end." };
  others.slice(0, 9).forEach((u) => book(soc1.id, u, adultPrices));
  others.slice(9, 12).forEach((u) => book(soc2.id, u, adultPrices));
  others.slice(0, 11).forEach((u) => book(comp1.id, u, adultPrices));
  book(comp1.id, alex, adultPrices);
  others.slice(4, 7).forEach((u) => book(jun1.id, u, juniors.prices));

  // A cancelled week (refunds already handled) and a one-off venue change.
  comp2.cancelled = { reason: comp2.date.endsWith("12-24") ? "Christmas Eve, no session" : "Hall unavailable this week", at: Date.now() };
  comp4.overrides = { venueId: "meadway", note: "Venue change this week only: we're at Meadway Sports Centre." };

  // Where Kate's credit came from: a session the club cancelled a fortnight ago.
  s.payments.push(
    { id: uid(), userId: "alex", kind: "charge", method: "card", amount: 431, fee: cardFee(431), description: "Card: Social Session (cancelled: hall flooded)", createdAt: Date.now() - 16 * 86400_000 },
    { id: uid(), userId: "alex", kind: "refund", method: "credit", amount: 402, fee: 0, description: "Refund to account credit: session cancelled, hall flooded", createdAt: Date.now() - 14 * 86400_000 },
  );
  s.notices.push({ id: uid(), userId: "alex", text: "You have £4.02 account credit from a cancelled session. It's used automatically at checkout.", createdAt: Date.now() - 86400_000, read: false });
  s.currentUserId = "sam";
  replaceState(s);
}
