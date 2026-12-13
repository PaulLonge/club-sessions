"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ImagePlus, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { BottomSheet, Card, EmptyState, Field, MoneyInput, NativeSelect, NumberInput, PageHeader, SectionTitle } from "@/components/kit";
import { WEEKDAY_NAMES, fmtTime, todayISO } from "@/lib/dates";
import { poster, shrinkImage } from "@/lib/posters";
import { endSeries, saveSeries, uid, useApp } from "@/lib/store";
import { MEMBER_LABEL, MEMBER_TYPES, type Series } from "@/lib/types";

export default function EditSeries() {
  const { id } = useParams<{ id: string }>();
  const s = useApp()!;
  const router = useRouter();
  const existing = s.series.find((x) => x.id === id);
  const isNew = id === "new";
  const [ending, setEnding] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [f, setF] = useState<Series>(
    () =>
      existing ?? {
        id: uid(),
        title: "",
        description: "",
        weekday: 2,
        start: "19:30",
        end: "21:30",
        venueId: s.venues[0]?.id ?? "",
        capacity: 30,
        prices: { "non-member": 600, member: 400, student: 300, junior: 300 },
        ability: "Mixed ability",
        gender: "Mixed",
        minAge: 16,
        startDate: todayISO(),
        weeksAhead: 8,
        active: true,
      },
  );
  if (!existing && !isNew) return <EmptyState title="Not found" action={<Link href="/admin/series" className="font-semibold text-primary underline">Back</Link>} />;

  const club = s.club!;
  const posterFor = (x: Series) =>
    poster({
      big: x.title.split(" ")[0] || "Session",
      small: x.title.split(" ").slice(1).join(" ") || "Weekly session",
      day: `${WEEKDAY_NAMES[x.weekday]}s`,
      time: `${fmtTime(x.start)} – ${fmtTime(x.end)}`,
      place: "",
      bg: club.primary,
      fg: "#ffffff",
      ball: club.accent,
    });
  // A generated poster follows the title, day and times; an uploaded photo is left alone.
  const set = (patch: Partial<Series>) =>
    setF((p) => {
      const next = { ...p, ...patch };
      const touches = ["title", "weekday", "start", "end"].some((k) => k in patch);
      if (touches && next.image?.startsWith("data:image/svg")) next.image = posterFor(next);
      return next;
    });
  const hasBookings = existing && s.bookings.some((b) => b.status === "booked" && b.occurrenceId.startsWith(existing.id + "_"));

  const makePoster = () => setF((p) => ({ ...p, image: posterFor(p) }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return toast.error("Add a title");
    if (!f.venueId) return toast.error("Add a venue first (Admin → Venues)");
    if (existing && hasBookings && existing.weekday !== f.weekday)
      return toast.error("Players are booked on this session's day. Cancel those weeks first, or start a new session on the new day.");
    saveSeries({ ...f, title: f.title.trim() });
    toast.success(isNew ? "Session created. The next weeks are open for booking." : "Saved. Every future week is updated.");
    router.push("/admin/series");
  };

  return (
    <>
      <PageHeader back={{ href: "/admin/series", label: "Recurring sessions" }} title={isNew ? "New recurring session" : f.title || "Edit session"} />
      {s.venues.length === 0 && (
        <p className="mb-4 rounded-xl bg-warning-soft p-3 text-sm text-warning">
          You need a venue first. <Link href="/admin/venues" className="font-semibold underline">Add one</Link>.
        </p>
      )}
      <form onSubmit={submit} className="space-y-4">
        <Card className="space-y-4">
          <Field label="Picture" hint="Shown on the session list and page. Photos are resized automatically.">
            <div className="overflow-hidden rounded-xl border bg-muted">
              {f.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.image} alt="" className="aspect-[8/5] w-full object-cover" />
              ) : (
                <div className="grid aspect-[8/5] place-items-center text-sm text-muted-foreground">No picture yet</div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
                <ImagePlus /> Upload photo
              </Button>
              <Button type="button" variant="outline" onClick={makePoster}>
                <Wand2 /> Make a poster
              </Button>
              {f.image && (
                <Button type="button" variant="ghost" onClick={() => set({ image: undefined })}>
                  Remove
                </Button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  set({ image: await shrinkImage(file) });
                } catch {
                  toast.error("That file isn't a picture we can read");
                }
              }}
            />
          </Field>
          <Field label="Title" htmlFor="title">
            <Input id="title" value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Social Session" />
          </Field>
          <Field label="Description" htmlFor="desc" hint="What happens, who it's for, what to bring.">
            <Textarea id="desc" rows={6} value={f.description} onChange={(e) => set({ description: e.target.value })} />
          </Field>
        </Card>

        <SectionTitle>When and where</SectionTitle>
        <Card className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="Every" htmlFor="wd" hint={!isNew && f.weekday !== existing?.weekday ? "Changing the day clears any single-week changes." : undefined}>
              <NativeSelect id="wd" value={f.weekday} onChange={(e) => set({ weekday: Number(e.target.value) })}>
                {WEEKDAY_NAMES.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Start" htmlFor="st">
              <Input id="st" type="time" value={f.start} onChange={(e) => set({ start: e.target.value })} />
            </Field>
            <Field label="End" htmlFor="en">
              <Input id="en" type="time" value={f.end} onChange={(e) => set({ end: e.target.value })} />
            </Field>
          </div>
          <Field label="Usual venue" htmlFor="v" hint="You can move a single week to another venue later.">
            <NativeSelect id="v" value={f.venueId} onChange={(e) => set({ venueId: e.target.value })}>
              {s.venues.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}, {x.postcode}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="First week" htmlFor="sd">
              <Input id="sd" type="date" value={f.startDate} onChange={(e) => set({ startDate: e.target.value })} />
            </Field>
            <Field label="Weeks open for booking" htmlFor="wa" hint="Rolls forward each week.">
              <NumberInput id="wa" min={1} max={26} value={f.weeksAhead} onChange={(n) => set({ weeksAhead: n })} />
            </Field>
          </div>
        </Card>

        <SectionTitle>Players and prices</SectionTitle>
        <Card className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Max players" htmlFor="cap">
              <NumberInput id="cap" min={1} max={500} value={f.capacity} onChange={(n) => set({ capacity: n })} />
            </Field>
            <Field label="Min age" htmlFor="age">
              <NumberInput id="age" min={4} max={99} value={f.minAge} onChange={(n) => set({ minAge: n })} />
            </Field>
            <Field label="Level" htmlFor="ab">
              <Input id="ab" value={f.ability} onChange={(e) => set({ ability: e.target.value })} />
            </Field>
            <Field label="Who" htmlFor="g">
              <Input id="g" value={f.gender} onChange={(e) => set({ gender: e.target.value })} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {MEMBER_TYPES.map((t) => (
              <Field key={t} label={`${MEMBER_LABEL[t]} £`} htmlFor={`p-${t}`}>
                <MoneyInput id={`p-${t}`} pence={f.prices[t]} onChange={(n) => set({ prices: { ...f.prices, [t]: n } })} />
              </Field>
            ))}
          </div>
          {!isNew && (
            <label className="flex items-center justify-between gap-3 text-sm">
              Taking bookings
              <Switch checked={f.active} onCheckedChange={(on) => (on ? set({ active: true }) : setEnding(true))} />
            </label>
          )}
        </Card>

        <div className="sticky bottom-20 z-10 flex gap-2 rounded-2xl border bg-card/95 p-2 shadow-lg backdrop-blur md:bottom-4">
          <Button type="submit" size="lg" className="flex-1">
            {isNew ? "Create session" : "Save for every week"}
          </Button>
          {!isNew && existing?.active && (
            <Button type="button" variant="destructive" size="lg" onClick={() => setEnding(true)} aria-label="End this session">
              <Trash2 />
            </Button>
          )}
        </div>
      </form>

      <BottomSheet
        open={ending}
        onClose={() => setEnding(false)}
        title="End this recurring session?"
        description="No new weeks will open. Any future weeks with bookings are cancelled and everyone is refunded and told."
        footer={
          <>
            <Button variant="outline" size="lg" onClick={() => setEnding(false)}>
              Keep it
            </Button>
            <Button
              variant="destructive"
              size="lg"
              onClick={() => {
                endSeries(f.id);
                setEnding(false);
                toast.success("Session ended");
                router.push("/admin/series");
              }}
            >
              End and refund
            </Button>
          </>
        }
      />
    </>
  );
}
