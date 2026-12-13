"use client";

import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { Card, PageHeader, Pill, Prose, SectionTitle } from "@/components/kit";
import { cardFee, money, useApp } from "@/lib/store";

const SETUP: { what: string; who: string; cost: string; detail: string }[] = [
  {
    what: "Stripe account",
    who: "Treasurer",
    cost: "Free to open",
    detail:
      "Sign up at stripe.com as the club. You'll need the club's bank account, the responsible person's ID and address, and the club's details. Stripe usually verifies within a day or two. You then pass the developer two codes from Stripe (test ones first, live ones later).",
  },
  {
    what: "Hosting",
    who: "The developer",
    cost: "£0 or ~£16/month",
    detail:
      "Where the app runs. Cloudflare's free plan allows taking payments and is plenty for a club, so it costs nothing. Vercel, where this demo runs, only allows payments on its Pro plan ($20/month (~£16)).",
  },
  {
    what: "Database",
    who: "The developer",
    cost: "£0",
    detail: "Where sessions, bookings and payments are kept so everyone sees the same thing. A free plan (Neon) is plenty for a club.",
  },
  {
    what: "Photo storage",
    who: "The developer",
    cost: "£0",
    detail: "Somewhere to keep session pictures. Free at a club's size.",
  },
  {
    what: "Emails",
    who: "The developer, plus a small change to the club's domain",
    cost: "£0",
    detail:
      "Booking confirmations, cancellations and venue changes by email. A free plan (Resend) covers about 3,000 a month. Whoever manages the club's web address adds two settings so emails don't land in spam.",
  },
  {
    what: "Web address",
    who: "Whoever runs the club website",
    cost: "£0",
    detail: "Use an address on the club's existing website, e.g. book.yourclub.com. One setting to add.",
  },
  {
    what: "Legal pages",
    who: "Committee",
    cost: "£0",
    detail:
      "The booking terms, refunds, privacy, safeguarding and participation pages in this demo are templates. Check them against your existing policies (and your governing body's templates) before going live.",
  },
];

const BUILT: [string, boolean, string][] = [
  ["Recurring sessions with picture, description, venue and player limit", true, "Built"],
  ["Edit or cancel a single week; move a week to another venue", true, "Built"],
  ["Find sessions, book one week or a block, cancel, waitlist", true, "Built"],
  ["Refunds to card or account credit; club cancellations refund everyone", true, "Built"],
  ["Member / student / junior prices, first session free, block discount", true, "Built"],
  ["Real logins (email link or password, two-step for admins)", false, "Live version"],
  ["Shared database so everyone sees the same sessions", false, "Live version"],
  ["Stripe Checkout and webhooks (real payments and refunds)", false, "Live version"],
  ["Emails for confirmations and changes", false, "Live version"],
  ["Parent accounts for juniors, with consent form", false, "Live version"],
];

export default function GoingLive() {
  const s = useApp();
  const fee = s?.club?.bookingFee ?? 29;
  const single = 600 + fee;
  const block = Math.round(402 * 4 * 0.9) + fee;
  return (
    <>
      <PageHeader back={{ href: "/info", label: "Info" }} title="What it takes to go live" subtitle="Everything needed to turn this demo into the club's real booking system, and what it costs." />

      <Card className="mb-4 bg-brand-accent/15">
        <h2 className="font-heading text-lg font-semibold">In short</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed">
          <li>
            Running the app can cost <b>£0 a month</b> on free plans.
          </li>
          <li>
            Stripe takes <b>1.5% + 20p</b> of each card payment. The {money(fee)} booking fee covers that on a single session.
          </li>
          <li>
            The club needs to <b>open a Stripe account</b> (the treasurer, about 15 minutes) and <b>check the policy pages</b>.
          </li>
          <li>The developer then adds real logins, shared data, emails and payments. Nothing else to buy.</li>
        </ul>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card className="border-2 border-primary">
          <Pill tone="brand">Cheapest</Pill>
          <p className="mt-2 font-heading text-3xl font-bold">£0/month</p>
          <p className="text-sm text-muted-foreground">Free plans for hosting, data and emails. You only pay Stripe&apos;s fee on each payment.</p>
        </Card>
        <Card>
          <Pill>Simplest</Pill>
          <p className="mt-2 font-heading text-3xl font-bold">~£16/month</p>
          <p className="text-sm text-muted-foreground">Vercel Pro ($20) where this demo runs now, plus Stripe&apos;s fee per payment.</p>
        </Card>
      </div>

      <SectionTitle>What you need to set up</SectionTitle>
      <ul className="space-y-3">
        {SETUP.map((x) => (
          <li key={x.what}>
            <Card className="p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-heading font-semibold">{x.what}</p>
                <Pill tone="accent">{x.cost}</Pill>
              </div>
              <p className="mt-0.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Who: {x.who}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{x.detail}</p>
            </Card>
          </li>
        ))}
      </ul>

      <SectionTitle>How payments work</SectionTitle>
      <Card>
        <Prose>
          <ol className="list-decimal space-y-2 pl-5">
            <li>A player taps <b>Pay</b>. They go to Stripe&apos;s own secure checkout page (card, Apple Pay or Google Pay), so card details never touch the club&apos;s site.</li>
            <li>Stripe tells the app the payment went through, and only then is the place confirmed. Two people can&apos;t pay for the last space.</li>
            <li>Stripe pays the money into the club&apos;s bank account automatically, usually a few working days later.</li>
            <li>Refunds go back to the player&apos;s card in 5 to 10 days. Account credit is instant and costs the club nothing, which is why the app offers it first.</li>
          </ol>
          <h2>Fees</h2>
          <table>
            <thead>
              <tr>
                <th>Example</th>
                <th>Player pays</th>
                <th>Stripe keeps</th>
                <th>Club gets</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>One session, non-member</td>
                <td>{money(single)}</td>
                <td>{money(cardFee(single))}</td>
                <td>{money(single - cardFee(single))}</td>
              </tr>
              <tr>
                <td>Block of 4, member (10% off)</td>
                <td>{money(block)}</td>
                <td>{money(cardFee(block))}</td>
                <td>{money(block - cardFee(block))}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm text-muted-foreground">
            Based on Stripe&apos;s standard UK card rate of 1.5% + 20p. Premium and non-UK cards cost a little more. Stripe doesn&apos;t return its fee when you refund, and
            charges a fee if a player disputes a payment with their bank. Check stripe.com/gb/pricing for current rates. A {money(fee)} booking fee covers the Stripe fee on a
            single session; block bookings pay it once, so players save and the club makes fewer, larger payments.
          </p>
          <h2>Security and the rules</h2>
          <ul>
            <li>Stripe handles card security and the bank&apos;s &quot;approve this payment&quot; step, so the club never stores card details.</li>
            <li>Once a year the club ticks through Stripe&apos;s short card-security questionnaire (the simplest version, called SAQ A).</li>
            <li>Admins sign in with two-step verification. Players&apos; emails and emergency contacts are only visible to organisers.</li>
          </ul>
        </Prose>
      </Card>

      <SectionTitle>What&apos;s in the demo already</SectionTitle>
      <Card>
        <ul className="space-y-2.5">
          {BUILT.map(([label, done, tag]) => (
            <li key={label} className="flex items-start gap-2.5 text-sm">
              {done ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> : <Circle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
              <span className="flex-1">{label}</span>
              <Pill tone={done ? "success" : "neutral"}>{tag}</Pill>
            </li>
          ))}
        </ul>
      </Card>

      <SectionTitle>Getting there</SectionTitle>
      <Card>
        <Prose>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Committee agrees to go ahead and reviews the <Link href="/legal/terms">legal pages</Link>.</li>
            <li>Treasurer opens the Stripe account and shares the test keys.</li>
            <li>The developer adds logins, shared data, emails and Stripe in test mode. The committee tries it with test cards.</li>
            <li>Run it alongside the current app for a couple of weeks, then switch Stripe to live and move players over.</li>
          </ol>
        </Prose>
      </Card>
    </>
  );
}
