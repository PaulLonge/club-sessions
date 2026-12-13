"use client";

import Link from "next/link";
import { CheckCircle2, Circle, Plus } from "lucide-react";
import { Card, PageHeader, SectionTitle, Stat } from "@/components/kit";
import { SessionCard } from "@/components/SessionCard";
import { addDays, todayISO } from "@/lib/dates";
import { money, upcoming, useApp } from "@/lib/store";

export default function AdminHome() {
  const s = useApp()!;
  const next = upcoming(s);
  const weekEnd = addDays(todayISO(), 7);
  const weekAhead = next.filter((v) => v.date < weekEnd);
  const cardIn = s.payments.filter((p) => p.method === "card" && p.kind === "charge").reduce((a, p) => a + p.amount, 0);
  const cardOut = s.payments.filter((p) => p.method === "card" && p.kind === "refund").reduce((a, p) => a + p.amount, 0);
  const fees = s.payments.reduce((a, p) => a + p.fee, 0);
  const owed = Object.values(s.credit).reduce((a, c) => a + c, 0);

  return (
    <>
      <PageHeader
        title="Club admin"
        subtitle="Your next sessions, bookings and money at a glance."
        action={
          <Link href="/admin/series/new" className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground">
            <Plus className="size-4" /> <span className="hidden sm:inline">New session</span>
            <span className="sm:hidden">New</span>
          </Link>
        }
      />
      {(s.venues.length === 0 || s.series.length === 0) && (
        <Card className="mb-4">
          <h2 className="font-heading text-lg font-semibold">Get your club ready</h2>
          <p className="mt-1 text-sm text-muted-foreground">Two steps and players can start booking.</p>
          <ol className="mt-3 space-y-2">
            {[
              { done: s.venues.length > 0, label: "Add the place you play", href: "/admin/venues" },
              { done: s.series.length > 0, label: "Set up a weekly session", href: "/admin/series/new" },
            ].map((step, i) => (
              <li key={i}>
                <Link href={step.href} className="flex min-h-11 items-center gap-3 rounded-xl border px-3 py-2 text-sm font-medium hover:bg-muted">
                  {step.done ? <CheckCircle2 className="size-5 text-success" /> : <Circle className="size-5 text-muted-foreground" />}
                  <span className={step.done ? "text-muted-foreground line-through" : ""}>
                    {i + 1}. {step.label}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Card>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Next 7 days" value={weekAhead.reduce((a, v) => a + v.booked.length, 0)} sub={`players across ${weekAhead.filter((v) => !v.cancelled).length} sessions`} />
        <Stat label="Card income" value={money(cardIn - cardOut)} sub={`after ${money(cardOut)} refunds`} />
        <Stat label="Stripe fees (est.)" value={money(fees)} sub="1.5% + 20p per payment" />
        <Stat label="Credit held" value={money(owed)} sub="owed to players as credit" />
      </div>

      <SectionTitle>Upcoming sessions</SectionTitle>
      <p className="-mt-2 mb-3 text-sm text-muted-foreground">Open one to see who&apos;s coming, change this week&apos;s venue or details, or cancel it.</p>
      <div className="space-y-3">
        {next.slice(0, 10).map((v) => (
          <SessionCard key={v.id} v={v} href={`/admin/sessions/${v.id}`} />
        ))}
      </div>
    </>
  );
}
