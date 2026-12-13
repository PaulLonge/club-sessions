"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { EmptyState, PageHeader, Prose } from "@/components/kit";
import { money, useApp } from "@/lib/store";
import type { Club } from "@/lib/types";

// Templates for a UK sports club. The club's committee should check them against
// its own policies (and its governing body's templates) before going live.

type Doc = { title: string; body: (c: Club, contact: ReactNode) => ReactNode };

const DOCS: Record<string, Doc> = {
  terms: {
    title: "Booking terms",
    body: (c, contact) => (
      <>
        <p>
          These terms apply when you book a session with {c.name} (&quot;the club&quot;, &quot;we&quot;) through this site. Questions: {contact}.
        </p>
        <h2>Your account</h2>
        <ul>
          <li>Give your real name and an email address you check. Keep your login to yourself; you&apos;re responsible for bookings made with it.</li>
          <li>You must be 16 or over to hold an account. Juniors are booked by a parent or guardian, who must complete the club&apos;s consent form first.</li>
        </ul>
        <h2>Bookings and prices</h2>
        <ul>
          <li>A booking is confirmed when your payment succeeds and you see the confirmation. Places are first come, first served.</li>
          <li>
            Prices depend on your membership type (non-member, member, student, junior). If you choose a cheaper price you aren&apos;t entitled to, the club may ask you to
            pay the difference.
          </li>
          {c.bookingFee > 0 && <li>A {money(c.bookingFee)} online booking fee is added once per payment to cover card processing.</li>}
          {c.firstSessionFree && <li>Your first session is free. One free session per person.</li>}
          {c.blockDiscountPct > 0 && <li>Booking 2 or more weeks together (a block) gets {c.blockDiscountPct}% off. Each week in a block can be cancelled on its own.</li>}
          <li>Payments are handled by Stripe. The club never sees or stores your full card number.</li>
        </ul>
        <h2>Changes by the club</h2>
        <ul>
          <li>We may need to change a session&apos;s venue, time or format. We&apos;ll tell you as soon as we can by email and on the session page.</li>
          <li>If we cancel a session you get a full refund of what you paid for it, the way you paid. If a change means you can&apos;t come, cancel and you&apos;ll get a full refund whatever the timing.</li>
        </ul>
        <h2>Cancelling</h2>
        <p>
          See <Link href="/legal/refunds">cancellations &amp; refunds</Link>. In short: cancel at least {c.cancelCutoffHours} hours before the start for a refund.
        </p>
        <h2>Taking part</h2>
        <ul>
          <li>Follow the coaches&apos; and organisers&apos; instructions, the club&apos;s code of conduct and the rules of the game.</li>
          <li>
            Dodgeball is a physical sport. Read the <Link href="/legal/participation">participation declaration</Link> you accept when signing up.
          </li>
          <li>The club may refuse entry to, or remove, anyone who puts others at risk or breaks the code of conduct. In that case a refund is at the committee&apos;s discretion.</li>
          <li>Photos and videos are sometimes taken at sessions. Tell an organiser if you don&apos;t want to appear in them.</li>
        </ul>
        <h2>Our responsibility to you</h2>
        <p>
          Nothing in these terms limits our liability for death or personal injury caused by our negligence, or anything else that can&apos;t be limited by law. Your
          statutory rights are not affected.
        </p>
        <h2>Changes to these terms</h2>
        <p>We may update these terms. The version shown when you book applies to that booking. These terms are governed by the law of England and Wales.</p>
      </>
    ),
  },
  refunds: {
    title: "Cancellations & refunds",
    body: (c, contact) => (
      <>
        <h2>If you cancel</h2>
        <ul>
          <li>
            <b>{c.cancelCutoffHours} hours or more before the start:</b> full refund of the session price, either as account credit (instant, used automatically next time) or
            back to your card (5 to 10 days). The online booking fee isn&apos;t refunded.
          </li>
          <li>
            <b>Less than {c.cancelCutoffHours} hours before:</b> no refund, but please still cancel so someone on the waitlist can have your place.
          </li>
          <li>Free places (like your first session) have nothing to refund.</li>
          <li>Block bookings: each week is treated on its own, at the price you paid for it after the discount.</li>
        </ul>
        <h2>If the club cancels or changes a session</h2>
        <ul>
          <li>Everyone booked gets a full refund of the session price the way they paid (card to card, credit to credit), and a message.</li>
          <li>If the venue or time changes and you can no longer come, cancel and you&apos;ll get a full refund whatever the timing.</li>
        </ul>
        <h2>Account credit</h2>
        <p>Credit stays on your account for 12 months and can be used on any session. Ask the club if you&apos;d rather have it back on your card.</p>
        <h2>Your legal rights</h2>
        <p>
          The usual 14-day right to cancel online purchases doesn&apos;t apply to leisure services booked for a specific date (Consumer Contracts Regulations 2013), which is
          why this policy sets out when you can cancel instead. This doesn&apos;t affect your other statutory rights.
        </p>
        <p>Problems or special circumstances (illness, injury): contact {contact} and the committee will help.</p>
      </>
    ),
  },
  privacy: {
    title: "Privacy notice",
    body: (c, contact) => (
      <>
        <p>
          {c.name} is the data controller for the personal information you give us through this site. Contact us about your data at {contact}.
        </p>
        <h2>What we collect</h2>
        <ul>
          <li>Your name, email and membership type.</li>
          <li>Your bookings, cancellations, account credit and payment records (amounts and dates).</li>
          <li>Optionally, an emergency contact.</li>
          <li>Health information only if you choose to tell an organiser something that affects your safety. We keep it to the people who need it.</li>
          <li>We do not see or store your card details; Stripe handles those.</li>
        </ul>
        <h2>Why we use it, and our lawful basis</h2>
        <table>
          <thead>
            <tr>
              <th>Use</th>
              <th>Lawful basis</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Running your bookings, payments, refunds and session updates</td>
              <td>Contract</td>
            </tr>
            <tr>
              <td>Keeping people safe at sessions (emergency contact, registers)</td>
              <td>Legitimate interests; vital interests in an emergency</td>
            </tr>
            <tr>
              <td>Keeping financial records</td>
              <td>Legal obligation</td>
            </tr>
            <tr>
              <td>Club news and socials</td>
              <td>Consent (you can withdraw it any time)</td>
            </tr>
          </tbody>
        </table>
        <h2>Who can see it</h2>
        <ul>
          <li>Club organisers and committee members who run sessions.</li>
          <li>Other players see only your first name, the initial of your surname and your picture (if you add one) on sessions you&apos;ve booked.</li>
          <li>
            Service providers who process data for us under contract: Stripe (payments), our hosting and database providers, and our email provider. Some are based in the
            US and use approved safeguards for transfers.
          </li>
          <li>Our governing body, only if you enter its leagues or competitions.</li>
        </ul>
        <h2>How long we keep it</h2>
        <ul>
          <li>Your account: until you ask us to close it, or 2 years after your last booking.</li>
          <li>Payment records: 6 years, as required for the club&apos;s accounts.</li>
        </ul>
        <h2>Your rights</h2>
        <p>
          You can ask to see, correct, download or delete your information, or object to how we use it. Contact {contact}. If you&apos;re unhappy with how we&apos;ve handled
          your data you can complain to the Information Commissioner&apos;s Office at <a href="https://ico.org.uk" target="_blank" rel="noreferrer">ico.org.uk</a>.
        </p>
        <h2>Children</h2>
        <p>Accounts are for people aged 16 and over. Juniors&apos; details are provided by a parent or guardian, who can exercise these rights for them.</p>
      </>
    ),
  },
  safeguarding: {
    title: "Safeguarding",
    body: (c, contact) => (
      <>
        <p>
          {c.name} is committed to the safety and wellbeing of everyone who takes part, especially children and adults at risk. We follow our governing body&apos;s
          safeguarding guidance.
        </p>
        <ul>
          <li>Organisers working with juniors hold DBS checks and safeguarding training.</li>
          <li>A parent or guardian must complete the consent form before a junior&apos;s first session, including medical information and emergency contacts.</li>
          <li>The club has a named welfare officer. Contact them through {contact}.</li>
        </ul>
        {c.website && (
          <p>
            Read the club&apos;s full safeguarding, code of conduct, complaints and equality policies on the{" "}
            <a href={`${c.website.replace(/\/$/, "")}/policies`} target="_blank" rel="noreferrer">
              club website
            </a>
            .
          </p>
        )}
        <h2>Worried about someone?</h2>
        <ul>
          <li>Someone in immediate danger: call 999.</li>
          <li>Tell the club welfare officer, or any organiser, as soon as you can.</li>
          <li>
            NSPCC helpline (concerns about a child): 0808 800 5000, <a href="https://www.nspcc.org.uk" target="_blank" rel="noreferrer">nspcc.org.uk</a>.
          </li>
        </ul>
      </>
    ),
  },
  participation: {
    title: "Risk & participation declaration",
    body: (c) => (
      <>
        <p>When you create an account you confirm the following.</p>
        <ul>
          <li>I understand dodgeball is a fast, physical sport and there is a risk of injury, including from balls, falls and collisions.</li>
          <li>I&apos;m fit and well enough to take part. I&apos;ll tell an organiser before the session about any condition, injury or medication that could affect my safety.</li>
          <li>I&apos;ll stop and tell an organiser if I feel unwell or get hurt.</li>
          <li>I&apos;ll follow the coaches&apos; instructions, the rules and the club&apos;s code of conduct, and wear suitable clothing and footwear.</li>
        </ul>
        <h2>Insurance</h2>
        <p>
          {c.name} holds public liability insurance. It doesn&apos;t usually cover personal accidents where nobody is at fault, so you may want your own personal accident
          cover, especially if you play competitively.
        </p>
        <p>This declaration doesn&apos;t remove the club&apos;s responsibility to run sessions safely, and doesn&apos;t affect your legal rights.</p>
      </>
    ),
  },
  cookies: {
    title: "Cookies",
    body: () => (
      <>
        <p>This site only uses what it needs to work, so it doesn&apos;t ask for cookie consent.</p>
        <ul>
          <li>
            <b>Sign-in:</b> keeps you logged in. (In this demo, your data is kept in your browser&apos;s local storage instead.)
          </li>
          <li>
            <b>Payments:</b> Stripe sets cookies on its checkout page to prevent fraud.
          </li>
        </ul>
        <p>There are no advertising or tracking cookies. If we ever add analytics we&apos;ll ask first.</p>
      </>
    ),
  },
};

export default function LegalPage() {
  const { slug } = useParams<{ slug: string }>();
  const s = useApp();
  if (!s) return null;
  const doc = DOCS[slug];
  if (!doc) return <EmptyState title="Page not found" action={<Link href="/info" className="font-semibold text-primary underline">All policies</Link>} />;
  const club: Club = s.club ?? {
    name: "the club",
    tagline: "",
    primary: "#1e3a8a",
    accent: "#f59e0b",
    bookingFee: 29,
    cancelCutoffHours: 24,
    firstSessionFree: true,
    blockDiscountPct: 10,
  };
  const contact = club.email ? <a href={`mailto:${club.email}`}>{club.email}</a> : "the club committee";
  return (
    <>
      <PageHeader back={{ href: "/info", label: "Info" }} title={doc.title} subtitle={`${club.name === "the club" ? "Club" : club.name} · last updated ${new Date().getFullYear()}`} />
      <p className="mb-5 rounded-xl bg-warning-soft p-3 text-sm text-warning">
        Template for the demo. The committee should check it against the club&apos;s own policies before going live. This isn&apos;t legal advice.
      </p>
      <Prose>{doc.body(club, contact)}</Prose>
    </>
  );
}
