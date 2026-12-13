"use client";

import Link from "next/link";
import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { Pill } from "@/components/kit";
import { fmtDate, fmtTime } from "@/lib/dates";
import type { SessionView } from "@/lib/store";
import { cn } from "@/lib/utils";

export function SessionStatus({ v, mine, waiting }: { v: SessionView; mine?: boolean; waiting?: boolean }) {
  if (v.cancelled) return <Pill tone="danger">Cancelled</Pill>;
  if (mine) return <Pill tone="success">Booked</Pill>;
  if (waiting) return <Pill tone="warning">On waitlist</Pill>;
  if (v.spaces === 0) return <Pill tone="neutral">Full</Pill>;
  if (v.spaces <= Math.max(3, Math.round(v.capacity * 0.1))) return <Pill tone="warning">{v.spaces} left</Pill>;
  return null;
}

export function SessionCard({ v, href, mine, waiting }: { v: SessionView; href: string; mine?: boolean; waiting?: boolean }) {
  const pct = Math.min(100, Math.round((v.booked.length / Math.max(1, v.capacity)) * 100));
  return (
    <Link
      href={href}
      className={cn(
        "group flex gap-3 rounded-2xl border bg-card p-3 shadow-[0_1px_2px_rgb(16_24_40/0.05)] transition hover:-translate-y-0.5 hover:shadow-md sm:gap-4",
        v.cancelled && "bg-muted/60",
      )}
    >
      <div className="relative aspect-[8/5] w-28 shrink-0 self-start overflow-hidden rounded-xl bg-muted sm:w-40">
        {v.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={v.image} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center bg-primary font-heading text-2xl font-bold text-primary-foreground">{v.title.slice(0, 1)}</div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className={cn("font-heading text-[15px] leading-snug font-semibold sm:text-base", v.cancelled && "line-through")}>{v.title}</h3>
          <SessionStatus v={v} mine={mine} waiting={waiting} />
        </div>
        <ul className="mt-1.5 space-y-1 text-[13px] text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5 shrink-0" aria-hidden />
            {fmtDate(v.date)}
          </li>
          <li className="flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0" aria-hidden />
            {fmtTime(v.start)} – {fmtTime(v.end)}
          </li>
          <li className={cn("flex items-center gap-1.5", v.occ.overrides.venueId && "font-semibold text-warning")}>
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{v.venue?.name ?? "Venue to be confirmed"}</span>
          </li>
        </ul>
        {!v.cancelled && (
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
              <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </div>
            <span className="flex items-center gap-1 text-xs font-semibold tabular-nums">
              <Users className="size-3.5" aria-hidden />
              {v.booked.length}/{v.capacity}
            </span>
          </div>
        )}
        {v.cancelled && <p className="mt-2 text-xs font-medium text-destructive">{v.cancelled.reason}</p>}
      </div>
    </Link>
  );
}
