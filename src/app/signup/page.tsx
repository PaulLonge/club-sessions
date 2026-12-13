"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Card, EmptyState, Field, NativeSelect, PageHeader } from "@/components/kit";
import { signUp, useApp } from "@/lib/store";
import type { MemberType } from "@/lib/types";

export default function SignUp() {
  const s = useApp();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [type, setType] = useState<MemberType>("non-member");
  const [emergency, setEmergency] = useState("");
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const [risk, setRisk] = useState(false);
  const [news, setNews] = useState(false);
  const [error, setError] = useState("");

  if (!s) return null;
  if (!s.club) return <EmptyState title="No club yet" action={<Link href="/" className="font-semibold text-primary underline">Get started</Link>} />;
  const club = s.club;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return setError("Please add your name and email.");
    if (!adult) return setError("Players booking their own place must be 16 or over. Juniors are booked by a parent or guardian.");
    if (!terms || !risk) return setError("Please accept the booking terms and the participation declaration.");
    if (s.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase()))
      return setError("There's already an account with that email. Use Switch user in the yellow bar to sign in as them.");
    signUp(name.trim(), email.trim(), type, { emergencyContact: emergency.trim() || undefined, marketing: news });
    toast.success(`Welcome to ${club.name}!`);
    // Go back to the session they were trying to book, if any.
    const next = new URLSearchParams(window.location.search).get("next");
    router.push(next?.startsWith("/") ? next : "/");
  };

  return (
    <>
      <PageHeader title="Create your account" subtitle={`Book ${club.name} sessions in a couple of taps.${club.firstSessionFree ? " Your first session is free." : ""}`} />
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Full name" htmlFor="n">
            <Input id="n" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </Field>
          <Field label="Email" htmlFor="e" hint="For booking confirmations and session changes.">
            <Input id="e" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </Field>
          <Field label="I am a…" htmlFor="t" hint="Members and students pay less. The club checks membership; you can change this later.">
            <NativeSelect id="t" value={type} onChange={(e) => setType(e.target.value as MemberType)}>
              <option value="non-member">Non-member</option>
              <option value="member">Club member</option>
              <option value="student">Student</option>
            </NativeSelect>
          </Field>
          <Field label="Emergency contact (optional)" htmlFor="ec" hint="Name and phone number. Only session organisers can see it.">
            <Input id="ec" value={emergency} onChange={(e) => setEmergency(e.target.value)} placeholder="e.g. Jo Smith, 07700 900123" />
          </Field>
          <div className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
            Demo: no password. The live app uses secure sign-in (an emailed link or a password), with two-step sign-in for admins.
          </div>

          <div className="space-y-3 pt-1">
            <Tick checked={adult} onChange={setAdult}>
              I&apos;m 16 or over. (Juniors aged 11–16 are signed up by a parent or guardian, who completes the club&apos;s consent form.)
            </Tick>
            <Tick checked={terms} onChange={setTerms}>
              I agree to the <Link href="/legal/terms" target="_blank" className="font-medium text-primary underline">booking terms</Link> and{" "}
              <Link href="/legal/refunds" target="_blank" className="font-medium text-primary underline">cancellation policy</Link>, and I&apos;ve read the{" "}
              <Link href="/legal/privacy" target="_blank" className="font-medium text-primary underline">privacy notice</Link>.
            </Tick>
            <Tick checked={risk} onChange={setRisk}>
              I understand dodgeball is a physical sport with a risk of injury, I&apos;m fit to take part, and I&apos;ll tell the organiser about anything that
              affects my safety. <Link href="/legal/participation" target="_blank" className="font-medium text-primary underline">Participation declaration</Link>
            </Tick>
            <Tick checked={news} onChange={setNews}>
              Send me club news and socials (optional, unsubscribe any time).
            </Tick>
          </div>

          {error && <p className="rounded-lg bg-danger-soft p-3 text-sm text-destructive" role="alert">{error}</p>}
          <Button type="submit" size="lg" className="w-full">
            Create account
          </Button>
        </form>
      </Card>
    </>
  );
}

function Tick({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(!!v)} className="mt-0.5 size-5" />
      <span>{children}</span>
    </label>
  );
}
