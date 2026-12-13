"use client";

import Link from "next/link";
import { ChevronRight, ExternalLink, FileText, Mail, Rocket } from "lucide-react";
import { Card, PageHeader, SectionTitle } from "@/components/kit";
import { money, useApp } from "@/lib/store";

const LEGAL = [
  ["terms", "Booking terms"],
  ["refunds", "Cancellations & refunds"],
  ["privacy", "Privacy notice"],
  ["safeguarding", "Safeguarding"],
  ["participation", "Risk & participation declaration"],
  ["cookies", "Cookies"],
] as const;

export default function InfoPage() {
  const s = useApp();
  if (!s) return null;
  const club = s.club;
  return (
    <>
      <PageHeader title={club?.name ?? "Club Sessions"} subtitle={club?.tagline || "Booking for your club's sessions."} />
      {club && (
        <Card className="space-y-2 text-sm">
          {club.website && (
            <a href={club.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 font-medium text-primary underline">
              <ExternalLink className="size-4" /> {club.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            </a>
          )}
          {club.email && (
            <a href={`mailto:${club.email}`} className="flex items-center gap-2 font-medium text-primary underline">
              <Mail className="size-4" /> {club.email}
            </a>
          )}
          <p className="pt-1 text-muted-foreground">
            {club.firstSessionFree && "First session free. "}
            Cancel {club.cancelCutoffHours}+ hours before for a refund.
            {club.bookingFee > 0 && ` ${money(club.bookingFee)} online booking fee per payment.`}
            {club.blockDiscountPct > 0 && ` ${club.blockDiscountPct}% off when you book 2 or more weeks together.`}
          </p>
        </Card>
      )}

      <Link href="/going-live" className="mt-4 flex items-center gap-3 rounded-2xl bg-primary p-4 text-primary-foreground">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-accent text-brand-accent-ink">
          <Rocket className="size-5" />
        </span>
        <span className="flex-1">
          <span className="block font-heading font-semibold">What it takes to go live</span>
          <span className="block text-sm opacity-85">Setup, monthly costs and how payments work</span>
        </span>
        <ChevronRight className="size-5" />
      </Link>

      <SectionTitle>Policies</SectionTitle>
      <ul className="divide-y rounded-2xl border bg-card">
        {LEGAL.map(([slug, label]) => (
          <li key={slug}>
            <Link href={`/legal/${slug}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted">
              <FileText className="size-4 text-muted-foreground" />
              <span className="flex-1 text-[15px] font-medium">{label}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
