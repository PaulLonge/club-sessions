"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, BarChart3, CalendarDays, Clock, Layers, MapPin, PoundSterling, Settings2, Share2, Users, UserRound, Megaphone, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, Card, EmptyState, Pill } from "@/components/kit";
import { BookingSheet, CancelSheet } from "@/components/BookingSheets";
import { fmtDate, fmtTime } from "@/lib/dates";
import { currentUser, hasHadSession, joinWaitlist, leaveWaitlist, money, myBooking, priceFor, upcoming, useApp, viewById } from "@/lib/store";
import { MEMBER_LABEL, MEMBER_TYPES } from "@/lib/types";

export default function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const s = useApp();
  const [booking, setBooking] = useState<false | "single" | "block">(false);
  const [cancelling, setCancelling] = useState(false);
  if (!s) return null;
  const v = viewById(s, decodeURIComponent(id));
  if (!v || !s.club) {
    return <EmptyState title="Session not found" body="It may have been removed." action={<Link href="/" className="font-semibold text-primary underline">See all sessions</Link>} />;
  }
  const club = s.club;
  const me = currentUser(s);
  const mine = me ? myBooking(s, me.id, v.id) : undefined;
  const waiting = me ? s.waitlist.some((w) => w.userId === me.id && w.occurrenceId === v.id) : false;
  const myPrice = me ? priceFor(v.series, me.memberType) : priceFor(v.series, "non-member");
  const firstFree = me && club.firstSessionFree && !hasHadSession(s, me.id);
  const moreWeeks = me ? upcoming(s).filter((x) => x.series.id === v.series.id && x.date >= v.date && !x.cancelled && x.spaces > 0 && !myBooking(s, me.id, x.id)).length : 0;
  const mapUrl = v.venue ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${v.venue.name}, ${v.venue.postcode}`)}` : undefined;

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: v.title, url });
      } catch {
        /* dismissed */
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    }
  };

  return (
    <div className="-mt-5 sm:mt-0">
      <div className="sm:grid sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-start sm:gap-5">
      <div className="relative -mx-4 aspect-[8/5] overflow-hidden bg-primary sm:sticky sm:top-28 sm:mx-0 sm:rounded-3xl">
        {v.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={v.image} alt="" className="h-full w-full object-cover" />
        )}
        <Link href="/" className="absolute top-3 left-3 grid size-11 place-items-center rounded-full bg-white/95 text-primary shadow-md" aria-label="Back to sessions">
          <ArrowLeft className="size-5" />
        </Link>
      </div>

      <Card className="relative mx-1 -mt-6 shadow-lg sm:m-0 sm:shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            {v.title !== v.series.title && <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{v.series.title} · this week</p>}
            <h1 className="font-heading text-2xl font-bold">{v.title}</h1>
          </div>
          {v.cancelled ? <Pill tone="danger">Cancelled</Pill> : mine ? <Pill tone="success">You&apos;re booked</Pill> : v.spaces === 0 ? <Pill tone="warning">Full</Pill> : null}
        </div>
        {v.venue && (
          <a href={mapUrl} target="_blank" rel="noreferrer" className="mt-1 flex items-start gap-1.5 text-[15px] font-medium text-primary underline underline-offset-2">
            <MapPin className="mt-0.5 size-4 shrink-0" />
            {v.venue.name}, {v.venue.address} {v.venue.postcode}
          </a>
        )}
        {v.note && !v.cancelled && (
          <p className="mt-4 flex gap-2 rounded-xl bg-brand-accent/20 p-3 text-sm font-medium">
            <Megaphone className="mt-0.5 size-4 shrink-0 text-primary" /> {v.note}
          </p>
        )}
        {v.cancelled && (
          <p className="mt-4 flex gap-2 rounded-xl bg-danger-soft p-3 text-sm font-medium text-destructive">
            <XCircle className="mt-0.5 size-4 shrink-0" /> Cancelled: {v.cancelled.reason}. Anyone booked has been refunded.
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2">
          {v.cancelled || v.past ? (
            <Button size="lg" disabled className="col-span-1">
              {v.cancelled ? "Cancelled" : "Finished"}
            </Button>
          ) : !me ? (
            <Link href={`/signup?next=${encodeURIComponent(`/sessions/${v.id}`)}`} className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-4 font-semibold text-primary-foreground">
              Sign up to book
            </Link>
          ) : mine ? (
            <Button size="lg" variant="outline" onClick={() => setCancelling(true)}>
              Cancel booking
            </Button>
          ) : v.spaces === 0 ? (
            waiting ? (
              <Button size="lg" variant="outline" onClick={() => (leaveWaitlist(me.id, v.id), toast("You've left the waitlist"))}>
                Leave waitlist
              </Button>
            ) : (
              <Button size="lg" onClick={() => (joinWaitlist(me.id, v.id), toast.success("You're on the waitlist. We'll tell you if a space opens."))}>
                Join waitlist
              </Button>
            )
          ) : (
            <Button size="lg" onClick={() => setBooking("single")}>
              Book
            </Button>
          )}
          <Button size="lg" variant="outline" onClick={share}>
            <Share2 /> Share
          </Button>
        </div>
        {me && !v.cancelled && !v.past && !mine && v.spaces > 0 && moreWeeks > 1 && (
          <button
            onClick={() => setBooking("block")}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-accent/25 py-3 text-sm font-semibold hover:bg-brand-accent/40"
          >
            <Layers className="size-4" /> Book several weeks{club.blockDiscountPct ? ` · save ${club.blockDiscountPct}%` : ""}
          </button>
        )}
        {me?.role === "admin" && (
          <Link href={`/admin/sessions/${v.id}`} className="mt-2 flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold hover:bg-muted">
            <Settings2 className="size-4" /> Manage this session
          </Link>
        )}

        <dl className="mt-5 grid border-t pt-4 grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <Detail icon={<CalendarDays />} label="Date">{fmtDate(v.date)}</Detail>
          <Detail icon={<Clock />} label="Time">
            {fmtTime(v.start)} – {fmtTime(v.end)}
          </Detail>
          <Detail icon={<BarChart3 />} label="Level">{v.series.ability}</Detail>
          <Detail icon={<UserRound />} label="Who">
            {v.series.gender} · {v.series.maxAge ? `${v.series.minAge}–${v.series.maxAge}` : `${v.series.minAge}+`}
          </Detail>
          <Detail icon={<PoundSterling />} label={me ? "Your price" : "Price"}>
            {firstFree ? (
              <>
                <b className="text-success">Free</b> <span className="text-xs text-muted-foreground">first session</span>
              </>
            ) : (
              <>
                {money(myPrice)} <span className="text-xs text-muted-foreground">{MEMBER_LABEL[me ? me.memberType : "non-member"].toLowerCase()}</span>
              </>
            )}
          </Detail>
          <Detail icon={<Users />} label="Players">
            {v.booked.length}/{v.capacity}
            {!v.cancelled && v.spaces > 0 && <span className="text-muted-foreground"> · {v.spaces} {v.spaces === 1 ? "space" : "spaces"} left</span>}
          </Detail>
        </dl>
      </Card>
      </div>

      <p className="mt-5 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        Hosted by <b className="text-foreground">{club.name}</b>
      </p>

      <Tabs defaultValue="info" className="mt-4">
        <TabsList variant="line" className="w-full border-b">
          <TabsTrigger value="info" className="h-11">
            Info
          </TabsTrigger>
          <TabsTrigger value="players" className="h-11">
            Players ({v.booked.length})
          </TabsTrigger>
          <TabsTrigger value="prices" className="h-11">
            Prices
          </TabsTrigger>
        </TabsList>
        <TabsContent value="info" className="pt-4">
          <h2 className="font-heading text-lg font-semibold">About this session</h2>
          <div className="mt-2 space-y-3 text-[15px] leading-relaxed whitespace-pre-line text-muted-foreground">{v.description}</div>
        </TabsContent>
        <TabsContent value="players" className="pt-4">
          {v.booked.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground">No one yet. Be the first!</p>
          ) : (
            <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4">
              {v.booked.map((b) => {
                const u = s.users.find((x) => x.id === b.userId);
                if (!u) return null;
                const [first, last] = u.name.split(" ");
                return (
                  <li key={b.id} className="flex flex-col items-center text-center">
                    <Avatar user={u} size={56} />
                    <span className="mt-1.5 text-sm font-medium">
                      {first} {last?.[0]}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-4 text-center text-xs text-muted-foreground">Players are shown by first name and initial only.</p>
        </TabsContent>
        <TabsContent value="prices" className="pt-4">
          <ul className="divide-y rounded-2xl border bg-card">
            {MEMBER_TYPES.map((t) => (
              <li key={t} className="flex justify-between px-4 py-3 text-sm">
                <span>{MEMBER_LABEL[t]}</span>
                <span className="font-semibold tabular-nums">{money(v.series.prices[t])}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            {club.bookingFee > 0 && `A ${money(club.bookingFee)} online booking fee is added once per payment, so a block booking pays it once. `}
            {club.firstSessionFree && "Your first session is free. "}
            Cancel at least {club.cancelCutoffHours} hours before the start for a refund.
          </p>
        </TabsContent>
      </Tabs>

      {me && <BookingSheet key={booking || "closed"} open={!!booking} onClose={() => setBooking(false)} occId={v.id} startBlock={booking === "block"} />}
      <CancelSheet key={cancelling ? "cancel-open" : "cancel-closed"} open={cancelling} onClose={() => setCancelling(false)} booking={mine} />
    </div>
  );
}

function Detail({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="relative min-w-0 pl-6">
      <dt className="text-xs text-muted-foreground">
        <span className="absolute top-0.5 left-0 text-primary [&_svg]:size-4" aria-hidden>
          {icon}
        </span>
        {label}
      </dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}
