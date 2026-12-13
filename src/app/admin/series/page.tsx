"use client";

import Link from "next/link";
import { ChevronRight, Plus, Repeat } from "lucide-react";
import { EmptyState, PageHeader, Pill } from "@/components/kit";
import { WEEKDAY_NAMES, fmtTime } from "@/lib/dates";
import { money, upcoming, useApp } from "@/lib/store";

export default function SeriesList() {
  const s = useApp()!;
  const next = upcoming(s);
  return (
    <>
      <PageHeader
        title="Recurring sessions"
        subtitle="Set a session up once and it repeats every week. Change or cancel single weeks from the Overview."
        action={
          <Link href="/admin/series/new" className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground">
            <Plus className="size-4" /> New
          </Link>
        }
      />
      {s.series.length === 0 ? (
        <EmptyState
          icon={<Repeat className="size-6" />}
          title="No sessions yet"
          body="Add your first weekly session: day, time, venue, picture, description and player limit."
          action={
            <Link href="/admin/series/new" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">
              Add a recurring session
            </Link>
          }
        />
      ) : (
        <ul className="space-y-3">
          {s.series.map((x) => {
            const venue = s.venues.find((v) => v.id === x.venueId);
            const coming = next.filter((v) => v.series.id === x.id && !v.cancelled);
            return (
              <li key={x.id}>
                <Link href={`/admin/series/${x.id}`} className="flex items-center gap-3 rounded-2xl border bg-card p-3 hover:shadow-md">
                  <div className="aspect-[8/5] w-24 shrink-0 overflow-hidden rounded-xl bg-muted">
                    {x.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={x.image} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-heading font-semibold">{x.title}</p>
                      {!x.active && <Pill>Ended</Pill>}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {WEEKDAY_NAMES[x.weekday]}s {fmtTime(x.start)}–{fmtTime(x.end)} · {venue?.name ?? "No venue"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Max {x.capacity} · from {money(Math.min(...Object.values(x.prices)))} · {coming.length} weeks open
                    </p>
                  </div>
                  <ChevronRight className="size-5 text-muted-foreground" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
