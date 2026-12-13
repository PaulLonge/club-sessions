"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, BottomSheet, Field, NativeSelect, PageHeader } from "@/components/kit";
import { giveCredit, money, setMemberType, useApp } from "@/lib/store";
import { MEMBER_LABEL, MEMBER_TYPES, type MemberType, type User } from "@/lib/types";

export default function Players() {
  const s = useApp()!;
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<User | null>(null);
  const [amount, setAmount] = useState("");
  const [why, setWhy] = useState("");

  const players = s.users.filter((u) => u.role === "player" && (u.name + " " + u.email).toLowerCase().includes(q.toLowerCase()));
  const count = (id: string) => s.bookings.filter((b) => b.userId === id && b.status === "booked").length;
  const current = sel ? s.users.find((u) => u.id === sel.id) ?? sel : null;

  return (
    <>
      <PageHeader title="Players" subtitle={`${s.users.filter((u) => u.role === "player").length} players. Set membership prices and add account credit.`} />
      <div className="relative mb-3">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search players" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <ul className="divide-y rounded-2xl border bg-card">
        {players.map((u) => (
          <li key={u.id}>
            <button className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-muted" onClick={() => setSel(u)}>
              <Avatar user={u} size={36} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{u.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {MEMBER_LABEL[u.memberType]} · {count(u.id)} {count(u.id) === 1 ? "booking" : "bookings"}
                  {s.credit[u.id] ? ` · ${money(s.credit[u.id])} credit` : ""}
                </p>
              </div>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">
        Only admins see this list. Players see each other by first name and initial only. Emails and emergency contacts are never shown to other players.
      </p>

      <BottomSheet open={!!current} onClose={() => setSel(null)} title={current?.name ?? ""} description={current ? [current.email, current.emergencyContact && `Emergency contact: ${current.emergencyContact}`].filter(Boolean).join(" · ") : undefined}>
        {current && (
          <div className="space-y-5">
            <Field label="Membership" htmlFor="mt" hint="Sets which price they pay.">
              <NativeSelect
                id="mt"
                value={current.memberType}
                onChange={(e) => {
                  setMemberType(current.id, e.target.value as MemberType);
                  toast.success("Membership updated");
                }}
              >
                {MEMBER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {MEMBER_LABEL[t]}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <div className="space-y-2">
              <p className="text-sm font-semibold">Account credit: {money(s.credit[current.id] ?? 0)}</p>
              <div className="grid grid-cols-2 gap-2">
                <Input type="number" step="0.01" inputMode="decimal" placeholder="£ amount" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label="Amount" />
                <Input placeholder="Reason" value={why} onChange={(e) => setWhy(e.target.value)} aria-label="Reason" />
              </div>
              <Button
                variant="outline"
                className="w-full"
                disabled={!Number(amount) || !why.trim()}
                onClick={() => {
                  giveCredit(current.id, Math.round(Number(amount) * 100), why.trim());
                  setAmount("");
                  setWhy("");
                  toast.success("Credit updated");
                }}
              >
                Add credit (use a minus to take it away)
              </Button>
              <p className="text-xs text-muted-foreground">E.g. an inclusion-fund place, or a goodwill credit. The player is told.</p>
            </div>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
