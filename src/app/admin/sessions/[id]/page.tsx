"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Ban, Eye, Repeat, RotateCcw, UserMinus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, BottomSheet, Card, EmptyState, Field, NativeSelect, NumberInput, PageHeader, Pill, SectionTitle } from "@/components/kit";
import { fmtDate, fmtTime } from "@/lib/dates";
import { adminRemoveBooking, cancelOccurrence, money, reinstateOccurrence, updateOccurrence, useApp, viewById } from "@/lib/store";
import { MEMBER_LABEL, type Booking, type OccurrenceOverrides } from "@/lib/types";

export default function ManageSession() {
  const { id } = useParams<{ id: string }>();
  const s = useApp()!;
  const v = viewById(s, decodeURIComponent(id));
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [removing, setRemoving] = useState<Booking | null>(null);
  const [form, setForm] = useState<OccurrenceOverrides | null>(null);
  const [tell, setTell] = useState(true);

  if (!v) return <EmptyState title="Session not found" action={<Link href="/admin" className="font-semibold text-primary underline">Back to admin</Link>} />;

  const o = v.occ.overrides;
  const f: OccurrenceOverrides = form ?? {
    title: v.title,
    venueId: v.venue?.id,
    start: v.start,
    end: v.end,
    capacity: v.capacity,
    note: o.note ?? "",
  };
  const set = (patch: Partial<OccurrenceOverrides>) => setForm({ ...f, ...patch });
  const refundTotal = v.booked.reduce((a, b) => a + b.price, 0);
  const waitlist = s.waitlist.filter((w) => w.occurrenceId === v.id);

  const save = () => {
    const sr = v.series;
    // Only store what differs from the recurring session, so later series edits still flow through.
    const overrides: OccurrenceOverrides = {};
    if (f.title && f.title !== sr.title) overrides.title = f.title;
    if (f.venueId && f.venueId !== sr.venueId) overrides.venueId = f.venueId;
    if (f.start && f.start !== sr.start) overrides.start = f.start;
    if (f.end && f.end !== sr.end) overrides.end = f.end;
    if (f.capacity && f.capacity !== sr.capacity) overrides.capacity = f.capacity;
    if (f.note?.trim()) overrides.note = f.note.trim();
    if (o.description) overrides.description = o.description;
    if ((overrides.capacity ?? sr.capacity) < v.booked.length) {
      toast.error(`${v.booked.length} players are already booked. Set the limit to at least ${v.booked.length}.`);
      return;
    }
    updateOccurrence(v.id, overrides, tell && v.booked.length > 0);
    setForm(null);
    setTell(true);
    toast.success(tell && v.booked.length ? `Saved. Booked players have been told what changed.` : "Saved");
  };

  return (
    <>
      <PageHeader
        back={{ href: "/admin", label: "Admin" }}
        title={v.title}
        subtitle={`${fmtDate(v.date)} · ${fmtTime(v.start)}–${fmtTime(v.end)} · ${v.venue?.name ?? "No venue"}`}
        action={v.cancelled ? <Pill tone="danger">Cancelled</Pill> : <Pill tone="brand">{v.booked.length}/{v.capacity}</Pill>}
      />
      <div className="flex flex-wrap gap-2">
        <Link href={`/sessions/${v.id}`} className="inline-flex h-11 items-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted">
          <Eye className="size-4" /> Player view
        </Link>
        <Link href={`/admin/series/${v.series.id}`} className="inline-flex h-11 items-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted">
          <Repeat className="size-4" /> Edit every week
        </Link>
      </div>

      <SectionTitle>Who&apos;s coming ({v.booked.length})</SectionTitle>
      {v.booked.length === 0 ? (
        <p className="text-sm text-muted-foreground">No bookings yet.</p>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {v.booked.map((b) => {
            const u = s.users.find((x) => x.id === b.userId);
            if (!u) return null;
            return (
              <li key={b.id} className="flex items-center gap-3 px-3 py-2.5">
                <Avatar user={u} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{u.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {MEMBER_LABEL[u.memberType]} · {b.price === 0 ? "free place" : `${money(b.price)} by ${b.method}`}
                    {b.blockId && " · block"}
                  </p>
                </div>
                {!v.cancelled && (
                  <Button variant="ghost" size="icon" aria-label={`Remove ${u.name}`} onClick={() => setRemoving(b)}>
                    <UserMinus className="size-4" />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {waitlist.length > 0 && (
        <p className="mt-2 text-sm text-muted-foreground">
          Waitlist: {waitlist.map((w) => s.users.find((u) => u.id === w.userId)?.name).join(", ")}
        </p>
      )}

      {!v.cancelled && (
        <>
          <SectionTitle>Change this week only</SectionTitle>
          <Card className="space-y-4">
            <Field label="Title" htmlFor="t">
              <Input id="t" value={f.title ?? ""} onChange={(e) => set({ title: e.target.value })} />
            </Field>
            <Field label="Venue" htmlFor="ven" hint="Different place this week? Change it here and booked players are told.">
              <NativeSelect id="ven" value={f.venueId} onChange={(e) => set({ venueId: e.target.value })}>
                {s.venues.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}, {x.postcode}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field label="Start" htmlFor="st">
                <Input id="st" type="time" value={f.start} onChange={(e) => set({ start: e.target.value })} />
              </Field>
              <Field label="End" htmlFor="en">
                <Input id="en" type="time" value={f.end} onChange={(e) => set({ end: e.target.value })} />
              </Field>
              <Field label="Max players" htmlFor="cap">
                <NumberInput id="cap" min={1} max={500} value={f.capacity ?? v.capacity} onChange={(n) => set({ capacity: n })} />
              </Field>
            </div>
            <Field label="Message for this week" htmlFor="note" hint="Shown at the top of the session, e.g. a venue change or what to bring.">
              <Textarea id="note" value={f.note ?? ""} onChange={(e) => set({ note: e.target.value })} rows={2} />
            </Field>
            {v.booked.length > 0 && (
              <label className="flex items-center justify-between gap-3 text-sm">
                Tell the {v.booked.length} booked {v.booked.length === 1 ? "player" : "players"} what changed
                <Switch checked={tell} onCheckedChange={setTell} />
              </label>
            )}
            <div className="flex gap-2">
              <Button size="lg" onClick={save} disabled={!form}>
                Save changes
              </Button>
              {form && (
                <Button size="lg" variant="ghost" onClick={() => setForm(null)}>
                  Undo
                </Button>
              )}
            </div>
          </Card>
        </>
      )}

      <SectionTitle>{v.cancelled ? "Cancelled" : "Cancel this week"}</SectionTitle>
      {v.cancelled ? (
        <Card>
          <p className="text-sm">
            Cancelled: <b>{v.cancelled.reason}</b>. Everyone booked was refunded and told.
          </p>
          <Button variant="outline" className="mt-3" onClick={() => (reinstateOccurrence(v.id), toast.success("Back on. Anyone who was refunded has been told they can book again."))}>
            <RotateCcw /> Put it back on
          </Button>
        </Card>
      ) : (
        <Card>
          <p className="text-sm text-muted-foreground">
            Everyone booked is refunded the way they paid (card back to card, credit back to credit) and gets a message. Other weeks aren&apos;t affected.
          </p>
          <Button variant="destructive" size="lg" className="mt-3" onClick={() => setCancelOpen(true)}>
            <Ban /> Cancel this session
          </Button>
        </Card>
      )}

      <BottomSheet
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title={`Cancel ${fmtDate(v.date)}?`}
        description={`${v.booked.length} players will be refunded ${money(refundTotal)} in total and told why.`}
        footer={
          <>
            <Button variant="outline" size="lg" onClick={() => setCancelOpen(false)}>
              Keep it on
            </Button>
            <Button
              variant="destructive"
              size="lg"
              disabled={!reason.trim()}
              onClick={() => {
                cancelOccurrence(v.id, reason.trim());
                setCancelOpen(false);
                toast.success(`Cancelled. ${v.booked.length} players refunded.`);
              }}
            >
              Cancel and refund
            </Button>
          </>
        }
      >
        <Field label="Reason (players see this)" htmlFor="r">
          <Input id="r" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Hall closed for exams" />
        </Field>
      </BottomSheet>

      <BottomSheet
        open={!!removing}
        onClose={() => setRemoving(null)}
        title="Remove this player?"
        description={removing && removing.price > 0 ? `${money(removing.price)} goes back to their account credit and they're told.` : "They're told, and their space opens up."}
        footer={
          <>
            <Button variant="outline" size="lg" onClick={() => setRemoving(null)}>
              Keep
            </Button>
            <Button
              variant="destructive"
              size="lg"
              onClick={() => {
                if (removing) adminRemoveBooking(removing.id);
                setRemoving(null);
                toast("Player removed");
              }}
            >
              Remove
            </Button>
          </>
        }
      />
    </>
  );
}
