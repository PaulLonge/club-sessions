"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, CreditCard, Lock, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { BottomSheet, Pill } from "@/components/kit";
import { fmtDate, fmtShortDate } from "@/lib/dates";
import { cancelMyBooking, checkout, money, myBooking, quote, refundable, upcoming, useApp, viewById, type Quote } from "@/lib/store";
import type { Booking } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Checkout. In the live app the "Pay" step hands over to Stripe Checkout (Stripe's own page),
 * and the booking is confirmed when Stripe's webhook says the payment succeeded.
 */
export function BookingSheet({
  open,
  onClose,
  occId,
  startBlock,
}: {
  open: boolean;
  onClose: () => void;
  occId: string;
  startBlock?: boolean;
}) {
  const s = useApp()!;
  const me = s.users.find((u) => u.id === s.currentUserId)!;
  const occ = s.occurrences.find((o) => o.id === occId)!;
  const [useCredit, setUseCredit] = useState(true);
  const [card, setCard] = useState("4242 4242 4242 4242");
  const [done, setDone] = useState<Quote | null>(null);
  const [paying, setPaying] = useState(false);
  const series = s.series.find((x) => x.id === occ.seriesId)!;
  const forJuniors = !!series.maxAge && series.maxAge < 18;
  const [guardian, setGuardian] = useState(false);

  // Bookable weeks of this series, starting from this session.
  const candidates = useMemo(
    () =>
      upcoming(s)
        .filter((v) => v.series.id === occ.seriesId && v.date >= occ.date && !v.cancelled && v.spaces > 0 && !myBooking(s, me.id, v.id))
        .map((v) => v.id),
    [s, occ, me.id],
  );

  // The parent remounts this sheet (via key) each time it opens, so these start fresh.
  const [weeks, setWeeks] = useState(() => (startBlock ? Math.min(4, candidates.length) : 1));

  const ids = candidates.slice(0, Math.max(1, weeks));
  const q = quote(s, me.id, ids, useCredit);
  const balance = s.credit[me.id] ?? 0;

  const pay = () => {
    setPaying(true);
    setTimeout(() => {
      const result = checkout(me.id, ids, useCredit, card.replace(/\D/g, "").slice(-4));
      setPaying(false);
      setDone(result);
      toast.success(result.lines.length > 1 ? `${result.lines.length} sessions booked` : "You're booked");
    }, 900);
  };

  if (done) {
    return (
      <BottomSheet open={open} onClose={onClose} title="You're booked">
        <div className="flex flex-col items-center text-center">
          <CheckCircle2 className="size-14 text-success" />
          <p className="mt-2 text-[15px]">
            {done.lines.length === 1 ? "See you there!" : `You're on ${done.lines.length} sessions.`} A confirmation would be emailed to {me.email} in the live
            app.
          </p>
          <ul className="mt-4 w-full space-y-1 text-left text-sm">
            {done.lines.map((l) => (
              <li key={l.occId} className="flex justify-between rounded-lg bg-muted px-3 py-2">
                <span>{fmtDate(l.occId.slice(-10))}</span>
                <span className="font-semibold tabular-nums">{l.price === 0 ? "Free" : money(l.price)}</span>
              </li>
            ))}
          </ul>
          <Button className="mt-5 w-full" size="lg" onClick={onClose}>
            Done
          </Button>
          <Link href="/me" className="mt-2 text-sm font-medium text-primary underline" onClick={onClose}>
            View my bookings
          </Link>
        </div>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={weeks > 1 ? "Book a block" : "Book this session"}
      description={weeks > 1 ? `Pay once for ${weeks} weeks${s.club!.blockDiscountPct ? ` and save ${s.club!.blockDiscountPct}%` : ""}.` : undefined}
    >
      {candidates.length > 1 && (
        <div className="mb-4">
          <p className="mb-2 text-sm font-semibold">How many weeks?</p>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: Math.min(8, candidates.length) }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setWeeks(n)}
                className={cn(
                  "h-11 min-w-11 rounded-xl border px-3 text-sm font-semibold",
                  weeks === n ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted",
                )}
              >
                {n === 1 ? "Just this week" : n}
              </button>
            ))}
          </div>
          {weeks > 1 && (
            <p className="mt-2 text-xs text-muted-foreground">
              {ids.map((id) => fmtShortDate(id.slice(-10))).join(", ")}. Can&apos;t make one? Cancel that week at least {s.club!.cancelCutoffHours} hours before for a refund.
            </p>
          )}
        </div>
      )}

      <div className="rounded-2xl border bg-background p-3">
        <ul className="space-y-2 text-sm">
          {q.lines.map((l) => (
            <li key={l.occId} className="flex items-start justify-between gap-3">
              <span>
                {fmtDate(l.occId.slice(-10))}
                {l.note && (
                  <Pill tone={l.price === 0 ? "success" : "accent"} className="ml-2 align-middle">
                    {l.note}
                  </Pill>
                )}
              </span>
              <span className="shrink-0 tabular-nums">
                {l.price !== l.full && <s className="mr-1.5 text-muted-foreground">{money(l.full)}</s>}
                {l.price === 0 ? "Free" : money(l.price)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1 border-t pt-3 text-sm">
          {q.creditUsed > 0 && (
            <div className="flex justify-between text-success">
              <span>Account credit</span>
              <span className="tabular-nums">−{money(q.creditUsed)}</span>
            </div>
          )}
          {q.fee > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>Online booking fee</span>
              <span className="tabular-nums">{money(q.fee)}</span>
            </div>
          )}
          <div className="flex justify-between pt-1 font-heading text-lg font-bold">
            <span>To pay</span>
            <span className="tabular-nums">{money(q.cardTotal)}</span>
          </div>
        </div>
      </div>

      {balance > 0 && (
        <label className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-success-soft px-3 py-2.5 text-sm">
          <span className="flex items-center gap-2 font-medium text-success">
            <Wallet className="size-4" /> Use my {money(balance)} credit
          </span>
          <Switch checked={useCredit} onCheckedChange={setUseCredit} />
        </label>
      )}

      {q.cardTotal > 0 && (
        <div className="mt-4 rounded-2xl border border-dashed p-3">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <CreditCard className="size-4" /> Card (test mode)
          </p>
          <Input className="mt-2 font-mono tracking-wider" value={card} onChange={(e) => setCard(e.target.value)} inputMode="numeric" aria-label="Test card number" />
          <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" />
            Demo: no money moves. In the live app this step opens Stripe&apos;s secure checkout (cards, Apple Pay, Google Pay) and card details never touch the
            club&apos;s site. 4242 4242 4242 4242 is Stripe&apos;s test card.
          </p>
        </div>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        By booking you agree to the{" "}
        <Link href="/legal/terms" className="underline" onClick={onClose}>
          booking terms
        </Link>{" "}
        and{" "}
        <Link href="/legal/refunds" className="underline" onClick={onClose}>
          cancellation policy
        </Link>
        : cancel {s.club!.cancelCutoffHours}+ hours before for a refund.
      </p>

      {forJuniors && (
        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]" checked={guardian} onChange={(e) => setGuardian(e.target.checked)} />
          <span>
            I&apos;m booking for a player aged {series.minAge}–{series.maxAge} and I&apos;m their parent or guardian.
            <span className="block text-xs text-muted-foreground">In the live version juniors are booked from a parent&apos;s account, with the child&apos;s details and medical notes.</span>
          </span>
        </label>
      )}

      <Button size="lg" className="mt-4 w-full" onClick={pay} disabled={paying || q.lines.length === 0 || (forJuniors && !guardian)}>
        {paying ? "Processing…" : q.cardTotal > 0 ? `Pay ${money(q.cardTotal)}` : "Confirm booking"}
      </Button>
    </BottomSheet>
  );
}

export function CancelSheet({ open, onClose, booking }: { open: boolean; onClose: () => void; booking: Booking | undefined }) {
  const s = useApp()!;
  const [to, setTo] = useState<"credit" | "card">("credit");
  if (!booking) return null;
  const ok = refundable(s, booking);
  const v = viewById(s, booking.occurrenceId);
  const cutoff = s.club!.cancelCutoffHours;
  const creditPart = Math.min(booking.creditPart ?? 0, booking.price);
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Cancel this booking?"
      description={v ? `${v.title} · ${fmtDate(v.date)}` : undefined}
      footer={
        <>
          <Button variant="outline" size="lg" onClick={onClose}>
            Keep my place
          </Button>
          <Button
            variant="destructive"
            size="lg"
            onClick={() => {
              cancelMyBooking(booking.id, to);
              toast("Booking cancelled");
              onClose();
            }}
          >
            Cancel booking
          </Button>
        </>
      }
    >
      {booking.price === 0 ? (
        <p className="text-sm text-muted-foreground">This was a free place, so there&apos;s nothing to refund. Your space goes to the next person.</p>
      ) : !ok ? (
        <p className="rounded-xl bg-warning-soft p-3 text-sm text-warning">
          It&apos;s less than {cutoff} hours to the start, so this cancellation isn&apos;t refunded. Cancelling still frees your space for someone else.
        </p>
      ) : booking.method === "credit" ? (
        <p className="text-sm">{money(booking.price)} goes back to your account credit.</p>
      ) : (
        <div className="space-y-2">
          <p className="text-sm">Refund {money(booking.price)} to:</p>
          {(
            [
              ["credit", "Account credit", "Instant. Used automatically on your next booking."],
              [
                "card",
                "My card",
                `${creditPart > 0 ? `${money(booking.price - creditPart)} to your card, ${money(creditPart)} you paid with credit goes back as credit. ` : ""}Back to your card in 5–10 days. The booking fee isn't refunded.`,
              ],
            ] as const
          ).map(([val, label, hint]) => (
            <label key={val} className={cn("flex cursor-pointer items-start gap-3 rounded-xl border p-3", to === val && "border-primary ring-2 ring-primary/20")}>
              <input type="radio" name="refund" className="mt-1 size-4 accent-[var(--primary)]" checked={to === val} onChange={() => setTo(val)} />
              <span>
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs text-muted-foreground">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      )}
    </BottomSheet>
  );
}
