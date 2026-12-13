"use client";

import { PageHeader, Pill, Stat } from "@/components/kit";
import { fmtStamp } from "@/lib/dates";
import { money, useApp } from "@/lib/store";

export default function Payments() {
  const s = useApp()!;
  const list = [...s.payments].sort((a, b) => b.createdAt - a.createdAt);
  const sum = (f: (p: (typeof list)[number]) => boolean) => list.filter(f).reduce((a, p) => a + p.amount, 0);
  const cardIn = sum((p) => p.method === "card" && p.kind === "charge");
  const cardRefunds = sum((p) => p.method === "card" && p.kind === "refund");
  const fees = list.reduce((a, p) => a + p.fee, 0);
  const net = cardIn - cardRefunds - fees;

  return (
    <>
      <PageHeader title="Payments" subtitle="Every charge and refund. In the live app this mirrors your Stripe dashboard, and payouts land in the club bank account." />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Taken by card" value={money(cardIn)} />
        <Stat label="Refunded to cards" value={money(cardRefunds)} />
        <Stat label="Stripe fees (est.)" value={money(fees)} sub="kept by Stripe, even on refunds" />
        <Stat label="To the club" value={money(net)} sub="paid out to your bank" />
      </div>
      <ul className="mt-6 divide-y rounded-2xl border bg-card">
        {list.length === 0 && <li className="p-4 text-sm text-muted-foreground">No payments yet.</li>}
        {list.map((p) => {
          const u = s.users.find((x) => x.id === p.userId);
          return (
            <li key={p.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{u?.name ?? "Unknown"}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {fmtStamp(p.createdAt)} · {p.description}
                </p>
              </div>
              <Pill tone={p.kind === "refund" ? "warning" : p.method === "credit" ? "neutral" : "success"}>
                {p.kind === "refund" ? "Refund" : p.method === "credit" ? "Credit" : "Card"}
              </Pill>
              <span className="w-20 text-right font-semibold tabular-nums">
                {p.kind === "refund" ? "−" : ""}
                {money(p.amount)}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
