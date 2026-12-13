"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { BottomSheet, Card, Field, PageHeader, SectionTitle } from "@/components/kit";
import { loadDemoClub } from "@/lib/demo";
import { resetAll, saveClub, useApp } from "@/lib/store";
import type { Club } from "@/lib/types";

export default function Settings() {
  const s = useApp()!;
  const router = useRouter();
  const [c, setC] = useState<Club>(s.club!);
  const [resetting, setResetting] = useState(false);
  const set = (p: Partial<Club>) => setC((x) => ({ ...x, ...p }));

  return (
    <>
      <PageHeader title="Club settings" />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveClub(c);
          toast.success("Settings saved");
        }}
        className="space-y-4"
      >
        <Card className="space-y-4">
          <Field label="Club name" htmlFor="cn">
            <Input id="cn" value={c.name} onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <Field label="Tagline" htmlFor="tl">
            <Input id="tl" value={c.tagline} onChange={(e) => set({ tagline: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Main colour" htmlFor="pc">
              <div className="flex gap-2">
                <input id="pc" type="color" value={c.primary} onChange={(e) => set({ primary: e.target.value })} className="h-11 w-14 rounded-lg border" />
                <Input value={c.primary} onChange={(e) => set({ primary: e.target.value })} aria-label="Main colour hex" />
              </div>
            </Field>
            <Field label="Highlight colour" htmlFor="ac">
              <div className="flex gap-2">
                <input id="ac" type="color" value={c.accent} onChange={(e) => set({ accent: e.target.value })} className="h-11 w-14 rounded-lg border" />
                <Input value={c.accent} onChange={(e) => set({ accent: e.target.value })} aria-label="Highlight colour hex" />
              </div>
            </Field>
          </div>
          <Field label="Contact email" htmlFor="em">
            <Input id="em" type="email" value={c.email ?? ""} onChange={(e) => set({ email: e.target.value })} />
          </Field>
        </Card>

        <SectionTitle>Booking rules</SectionTitle>
        <Card className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <Field label="Booking fee £" htmlFor="bf" hint="Once per payment. Covers Stripe's ~1.5% + 20p.">
              <Input id="bf" type="number" step="0.01" min={0} value={(c.bookingFee / 100).toFixed(2)} onChange={(e) => set({ bookingFee: Math.round(Number(e.target.value) * 100) })} />
            </Field>
            <Field label="Refund cut-off (hours)" htmlFor="co">
              <Input id="co" type="number" min={0} value={c.cancelCutoffHours} onChange={(e) => set({ cancelCutoffHours: Number(e.target.value) })} />
            </Field>
            <Field label="Block discount %" htmlFor="bd" hint="For 2+ weeks booked together.">
              <Input id="bd" type="number" min={0} max={50} value={c.blockDiscountPct} onChange={(e) => set({ blockDiscountPct: Number(e.target.value) })} />
            </Field>
          </div>
          <label className="flex items-center justify-between gap-3 text-sm">
            First session free for new players
            <Switch checked={c.firstSessionFree} onCheckedChange={(v) => set({ firstSessionFree: v })} />
          </label>
        </Card>
        <Button type="submit" size="lg" className="w-full sm:w-auto">
          Save settings
        </Button>
      </form>

      <SectionTitle>Demo</SectionTitle>
      <Card className="space-y-3">
        <p className="text-sm text-muted-foreground">Everything is stored in this browser only. Start again whenever you like.</p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              loadDemoClub();
              toast.success("Demo club reloaded");
              router.push("/");
            }}
          >
            Reload Berkshire Royals demo
          </Button>
          <Button variant="destructive" onClick={() => setResetting(true)}>
            Clear everything
          </Button>
        </div>
      </Card>

      <BottomSheet
        open={resetting}
        onClose={() => setResetting(false)}
        title="Clear the demo?"
        description="Removes the club, sessions, players and bookings from this browser. You can load the demo again afterwards."
        footer={
          <>
            <Button variant="outline" size="lg" onClick={() => setResetting(false)}>
              Keep
            </Button>
            <Button
              variant="destructive"
              size="lg"
              onClick={() => {
                resetAll();
                router.push("/");
              }}
            >
              Clear everything
            </Button>
          </>
        }
      />
    </>
  );
}
