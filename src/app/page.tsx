"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarX2, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Card, EmptyState, Field } from "@/components/kit";
import { SessionCard } from "@/components/SessionCard";
import { loadDemoClub } from "@/lib/demo";
import { addDays, fmtShortDate, todayISO, weekStart } from "@/lib/dates";
import { createClub, currentUser, myBooking, upcoming, useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function Home() {
  const s = useApp();
  if (!s) return null;
  if (!s.club) return <Welcome />;
  return <SessionList />;
}

function SessionList() {
  const s = useApp()!;
  const club = s.club!;
  const me = currentUser(s);
  // Remember the filter for this visit, so coming Back from a session keeps it.
  const [seriesFilter, setFilter] = useState<string>(() => sessionStorage.getItem("cs-filter") ?? "all");
  const setSeriesFilter = (id: string) => {
    sessionStorage.setItem("cs-filter", id);
    setFilter(id);
  };
  const [showFull, setShowFull] = useState(true);
  const [allWeeks, setAllWeeks] = useState(false);

  const sessions = useMemo(
    () =>
      upcoming(s).filter(
        (v) => (seriesFilter === "all" || v.series.id === seriesFilter) && (showFull || v.spaces > 0 || (me && myBooking(s, me.id, v.id))),
      ),
    [s, seriesFilter, showFull, me],
  );

  const weeks = useMemo(() => {
    const map = new Map<string, typeof sessions>();
    for (const v of sessions) {
      const k = weekStart(v.date);
      map.set(k, [...(map.get(k) ?? []), v]);
    }
    return [...map.entries()];
  }, [sessions]);
  const shownWeeks = allWeeks ? weeks : weeks.slice(0, 4);

  const thisWeek = weekStart(todayISO());
  const isSunday = new Date().getDay() === 0;
  const weekLabel = (k: string) =>
    k === thisWeek ? "This week" : k === addDays(thisWeek, 7) ? (isSunday ? "This coming week" : "Next week") : `Week of ${fmtShortDate(k)}`;

  const activeSeries = s.series.filter((x) => x.active);
  if (seriesFilter !== "all" && !activeSeries.some((x) => x.id === seriesFilter)) setFilter("all");

  return (
    <>
      <section className="relative mb-5 overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground sm:p-7">
        <div aria-hidden className="absolute -top-14 -right-14 size-32 rounded-full bg-brand-accent opacity-90 sm:-top-10 sm:-right-10 sm:size-44" />
        <div aria-hidden className="absolute top-16 right-24 hidden size-10 rounded-full bg-brand-accent opacity-60 sm:block" />
        <p className="relative text-xs font-semibold tracking-widest uppercase opacity-80">Book a session</p>
        <h1 className="relative mt-1 max-w-[14ch] pr-6 sm:max-w-[16ch] sm:pr-0 font-heading text-2xl leading-tight font-extrabold sm:text-3xl">{club.name}</h1>
        {club.tagline && <p className="relative mt-2 max-w-md pr-10 sm:pr-0 text-[15px] opacity-90">{club.tagline}</p>}
        {!me && (
          <div className="relative mt-4 flex flex-wrap gap-2">
            <Link href="/signup" className="inline-flex h-11 items-center rounded-lg bg-brand-accent px-4 text-sm font-semibold text-brand-accent-ink">
              Create an account
            </Link>
          </div>
        )}
      </section>

      <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {[{ id: "all", title: "All sessions" }, ...activeSeries].map((x) => (
          <button
            key={x.id}
            onClick={() => setSeriesFilter(x.id)}
            className={cn(
              "h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors",
              seriesFilter === x.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
            )}
          >
            {x.title}
          </button>
        ))}
      </div>
      <label className="mb-4 flex items-center justify-end gap-2 text-sm text-muted-foreground">
        Include full sessions <Switch checked={showFull} onCheckedChange={setShowFull} />
      </label>

      {weeks.length === 0 ? (
        <EmptyState
          icon={<CalendarX2 className="size-6" />}
          title="No sessions to show"
          body={activeSeries.length === 0 ? "The club hasn't added any sessions yet." : "Try another filter."}
          action={
            me?.role === "admin" && activeSeries.length === 0 ? (
              <Link href="/admin/series/new" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">
                Add a recurring session
              </Link>
            ) : undefined
          }
        />
      ) : (
        shownWeeks.map(([k, list]) => (
          <section key={k} className="mb-6">
            <h2 className="mb-2 font-heading text-sm font-semibold tracking-wide text-muted-foreground uppercase">{weekLabel(k)}</h2>
            <div className="space-y-3">
              {list.map((v) => (
                <SessionCard
                  key={v.id}
                  v={v}
                  href={`/sessions/${v.id}`}
                  mine={!!(me && myBooking(s, me.id, v.id))}
                  waiting={!!(me && s.waitlist.some((w) => w.userId === me.id && w.occurrenceId === v.id))}
                />
              ))}
            </div>
          </section>
        ))
      )}
      {!allWeeks && weeks.length > shownWeeks.length && (
        <Button variant="outline" size="lg" className="w-full" onClick={() => setAllWeeks(true)}>
          Show later weeks
        </Button>
      )}
    </>
  );
}

function Welcome() {
  const router = useRouter();
  const [clubName, setClubName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  return (
    <>
      <section className="mb-6 rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8">
        <p className="text-xs font-semibold tracking-widest uppercase opacity-80">Club Sessions · demo</p>
        <h1 className="mt-2 font-heading text-3xl leading-tight font-extrabold">Recurring sessions, bookings and payments for your club</h1>
        <p className="mt-3 max-w-lg text-[15px] opacity-90">
          Set up weekly sessions with a picture, description, venue and player limit. Players find them, book one week or a block, cancel, and pay
          online.
        </p>
      </section>

      <Card className="border-2 border-brand-accent">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-accent text-brand-accent-ink">
            <Sparkles className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-lg font-semibold">Try it with Berkshire Royals Dodgeball Club</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Loads the club&apos;s colours, Tuesday and Thursday sessions, venues and prices, plus some made-up players and bookings. You&apos;ll start as
              a new player; switch to the club admin from the bar at the top.
            </p>
            <Button
              size="lg"
              className="mt-4 w-full sm:w-auto"
              onClick={() => {
                loadDemoClub();
                toast.success("Berkshire Royals demo loaded");
                window.scrollTo(0, 0);
                router.push("/");
              }}
            >
              <Wand2 /> Load the demo club
            </Button>
          </div>
        </div>
      </Card>

      <Card className="mt-4">
        <h2 className="font-heading text-lg font-semibold">Or set up your own club</h2>
        <p className="mt-1 text-sm text-muted-foreground">You&apos;ll be the admin. Add venues and recurring sessions next.</p>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!clubName.trim() || !name.trim()) return;
            createClub(clubName.trim(), name.trim(), email.trim());
            router.push("/admin");
          }}
        >
          <Field label="Club name" htmlFor="club">
            <Input id="club" value={clubName} onChange={(e) => setClubName(e.target.value)} placeholder="e.g. Riverside Netball Club" required />
          </Field>
          <Field label="Your name" htmlFor="name">
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Your email" htmlFor="email" hint="Demo only: nothing is sent.">
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Button type="submit" variant="outline" size="lg" className="w-full sm:w-auto">
            Create club
          </Button>
        </form>
      </Card>
    </>
  );
}
