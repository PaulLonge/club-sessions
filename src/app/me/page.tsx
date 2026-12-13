"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, CalendarPlus, Receipt, Ticket, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, EmptyState, PageHeader, Pill, SectionTitle } from "@/components/kit";
import { SessionCard } from "@/components/SessionCard";
import { CancelSheet } from "@/components/BookingSheets";
import { fmtDate, fmtStamp } from "@/lib/dates";
import { currentUser, markNoticesRead, money, useApp, view, type SessionView } from "@/lib/store";
import { MEMBER_LABEL, type Booking } from "@/lib/types";

export default function MyBookings() {
  const s = useApp();
  const [cancel, setCancel] = useState<Booking | undefined>();
  const me = s ? currentUser(s) : undefined;
  const meId = me?.id;
  const notices = s && me ? s.notices.filter((n) => n.userId === me.id) : [];
  const unread = notices.filter((n) => !n.read).length;

  // Notices count as read once you've been here a moment.
  useEffect(() => {
    if (!meId || !unread) return;
    const t = setTimeout(() => markNoticesRead(meId), 2500);
    return () => clearTimeout(t);
  }, [meId, unread]);

  if (!s) return null;
  if (!s.club) return <EmptyState title="No club yet" action={<Link href="/" className="font-semibold text-primary underline">Get started</Link>} />;
  if (!me)
    return (
      <EmptyState
        icon={<Ticket className="size-6" />}
        heading
        title="Sign in to see your bookings"
        body="Create an account, or use Switch user in the bar at the top."
        action={
          <Link href="/signup" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">
            Create an account
          </Link>
        }
      />
    );

  const mine = s.bookings.filter((b) => b.userId === me.id);
  const withView = (b: Booking) => {
    const o = s.occurrences.find((x) => x.id === b.occurrenceId);
    return o ? { b, v: view(s, o) } : null;
  };
  const rows = mine.map(withView).filter((x): x is { b: Booking; v: SessionView } => !!x?.v);
  const upcomingRows = rows.filter((r) => r.b.status === "booked" && !r.v.past).sort((a, b) => a.v.startsAt.getTime() - b.v.startsAt.getTime());
  const history = rows.filter((r) => !(r.b.status === "booked" && !r.v.past)).sort((a, b) => b.v.startsAt.getTime() - a.v.startsAt.getTime());
  const payments = s.payments.filter((p) => p.userId === me.id).sort((a, b) => b.createdAt - a.createdAt);
  const credit = s.credit[me.id] ?? 0;
  const waitlist = s.waitlist.filter((w) => w.userId === me.id);

  return (
    <>
      <PageHeader title="My bookings" subtitle={`${me.name} · ${MEMBER_LABEL[me.memberType]}${me.role === "admin" ? " · club admin" : ""}`} />

      {(upcomingRows.length > 0 || credit > 0) && <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <Ticket className="size-3.5" /> Coming up
          </p>
          <p className="mt-1 font-heading text-2xl font-bold">{upcomingRows.length}</p>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <Wallet className="size-3.5" /> Account credit
          </p>
          <p className="mt-1 font-heading text-2xl font-bold text-success">{money(credit)}</p>
        </Card>
      </div>}

      {notices.length > 0 && (
        <>
          <SectionTitle>
            <span id="notices" className="flex items-center gap-2">
              <Bell className="size-4" /> Notifications
            </span>
          </SectionTitle>
          <ul className="space-y-2">
            {notices.slice(0, 6).map((n) => (
              <li key={n.id} className={`rounded-xl border p-3 text-sm ${n.read ? "bg-card" : "border-primary/30 bg-primary/5"}`}>
                <p>{n.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">{fmtStamp(n.createdAt)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">In the live app these also arrive by email.</p>
        </>
      )}

      <SectionTitle>Upcoming</SectionTitle>
      {upcomingRows.length === 0 ? (
        <EmptyState
          icon={<CalendarPlus className="size-6" />}
          title="Nothing booked yet"
          action={
            <Link href="/" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">
              Find a session
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {upcomingRows.map(({ b, v }) => (
            <div key={b.id}>
              <SessionCard v={v} href={`/sessions/${v.id}`} mine />
              <div className="mt-1 flex items-center justify-between px-1 text-xs text-muted-foreground">
                <span>
                  {b.price === 0
                    ? "Free place"
                    : b.creditPart
                      ? `Paid ${money(b.price)}: ${money(b.creditPart)} credit, ${money(b.price - b.creditPart)} card`
                      : `Paid ${money(b.price)} by ${b.method === "credit" ? "account credit" : "card"}`}
                  {b.blockId && " · block booking"}
                </span>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setCancel(b)}>
                  Cancel
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {waitlist.length > 0 && (
        <>
          <SectionTitle>On the waitlist</SectionTitle>
          <ul className="space-y-2">
            {waitlist.map((w) => {
              const o = s.occurrences.find((x) => x.id === w.occurrenceId);
              const v = o && view(s, o);
              return v ? (
                <li key={w.id}>
                  <Link href={`/sessions/${v.id}`} className="flex justify-between rounded-xl border bg-card p-3 text-sm">
                    <span className="font-medium">{v.title}</span>
                    <span className="text-muted-foreground">{fmtDate(v.date)}</span>
                  </Link>
                </li>
              ) : null;
            })}
          </ul>
        </>
      )}

      {history.length > 0 && (
        <>
          <SectionTitle>Past and cancelled</SectionTitle>
          <ul className="divide-y rounded-2xl border bg-card">
            {history.map(({ b, v }) => (
              <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{v.title}</p>
                  <p className="text-xs text-muted-foreground">{fmtDate(v.date)}</p>
                </div>
                {b.status === "cancelled" ? (
                  <Pill tone={b.refund?.to === "none" && b.price > 0 ? "warning" : "neutral"}>
                    {b.price === 0
                      ? "Cancelled"
                      : b.refund?.to === "none"
                        ? "Cancelled, no refund"
                        : `Refunded ${money(b.refund?.amount ?? 0)}${b.creditPart && b.refund?.to === "card" ? "" : ` to ${b.refund?.to === "card" ? "card" : "credit"}`}`}
                  </Pill>
                ) : (
                  <Pill tone="success">Attended</Pill>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {payments.length > 0 && (
        <>
          <SectionTitle>
            <span className="flex items-center gap-2">
              <Receipt className="size-4" /> Payments
            </span>
          </SectionTitle>
          <ul className="divide-y rounded-2xl border bg-card">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate">{p.description}</p>
                  <p className="text-xs text-muted-foreground">{fmtStamp(p.createdAt)}</p>
                </div>
                <span className={`shrink-0 font-semibold tabular-nums ${p.kind === "refund" ? "text-success" : ""}`}>
                  {p.kind === "refund" ? "+" : "−"}
                  {money(p.amount)}
                </span>
              </li>
            ))}
          </ul>
          {me.cardLast4 && <p className="mt-2 text-xs text-muted-foreground">Saved card ending {me.cardLast4} (in the live app Stripe stores it, not the club).</p>}
        </>
      )}

      <CancelSheet key={cancel?.id ?? "closed"} open={!!cancel} onClose={() => setCancel(undefined)} booking={cancel} />
    </>
  );
}
