"use client";

import Link from "next/link";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { ChevronLeft } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { User } from "@/lib/types";

/** Text colour that reads on a given background colour. */
export function inkFor(hex: string): string {
  const h = hex.replace("#", "");
  const n = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return L > 0.4 ? "#121826" : "#ffffff";
}

export function Card({ className, ...rest }: ComponentProps<"section">) {
  return <section className={cn("rounded-2xl border bg-card p-4 shadow-[0_1px_2px_rgb(16_24_40/0.05)] sm:p-5", className)} {...rest} />;
}

export function PageHeader({
  title,
  subtitle,
  action,
  back,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-5">
      {back && (
        <Link href={back.href} className="-ml-1 mb-2 inline-flex h-9 items-center gap-1 rounded-lg pr-2 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ChevronLeft className="size-4" aria-hidden /> {back.label}
        </Link>
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </header>
  );
}

export type Tone = "neutral" | "success" | "warning" | "danger" | "brand" | "accent";
const TONE: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-destructive",
  brand: "bg-primary text-primary-foreground",
  accent: "bg-brand-accent text-brand-accent-ink",
};

export function Pill({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", TONE[tone], className)}>
      {children}
    </span>
  );
}

export function EmptyState({ icon, title, body, action, heading }: { icon?: ReactNode; title: string; body?: ReactNode; action?: ReactNode; heading?: boolean }) {
  const Title = heading ? "h1" : "p";
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-10 text-center">
      {icon && <div className="mb-3 grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">{icon}</div>}
      <Title className="font-heading text-lg font-semibold">{title}</Title>
      {body && <div className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function Avatar({ user, size = 40 }: { user: Pick<User, "name" | "colour">; size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-grid shrink-0 place-items-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, background: user.colour, fontSize: size * 0.38 }}
    >
      {initials(user.name)}
    </span>
  );
}

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: ReactNode; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function NativeSelect({ className, ...rest }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm",
        className,
      )}
      {...rest}
    />
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 font-heading text-2xl font-bold">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mt-7 mb-3 flex items-center justify-between gap-3">
      <h2 className="font-heading text-lg font-semibold">{children}</h2>
      {action}
    </div>
  );
}

/** Bottom sheet on phones, centred panel on larger screens. */
export function BottomSheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="bottom"
        className="max-h-[92dvh] gap-0 overflow-y-auto rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:inset-auto! sm:top-1/2! sm:left-1/2! sm:w-full sm:max-w-lg sm:-translate-x-1/2! sm:-translate-y-1/2! sm:rounded-3xl sm:border"
      >
        <div aria-hidden className="mx-auto mb-3 h-1.5 w-10 shrink-0 rounded-full bg-border sm:hidden" />
        <SheetTitle className="pr-8 font-heading text-xl font-bold">{title}</SheetTitle>
        {description && <SheetDescription className="mt-1">{description}</SheetDescription>}
        {children && <div className="mt-4">{children}</div>}
        {footer && <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
      </SheetContent>
    </Sheet>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-3 text-[15px] leading-relaxed [&_h2]:mt-7 [&_h2]:font-heading [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:font-semibold [&_li]:ml-5 [&_li]:list-disc [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_table]:w-full [&_td]:border-t [&_td]:py-2 [&_td]:pr-3 [&_td]:align-top [&_th]:pb-2 [&_th]:pr-3 [&_th]:text-left [&_th]:text-xs [&_th]:uppercase [&_th]:text-muted-foreground">
      {children}
    </div>
  );
}

type InputProps = Omit<ComponentProps<typeof Input>, "value" | "onChange" | "type">;

/** Pounds field that keeps what you type and stores pence. Reformats when you leave it. */
export function MoneyInput({ pence, onChange, ...rest }: InputProps & { pence: number; onChange: (pence: number) => void }) {
  const [text, setText] = useState((pence / 100).toFixed(2));
  return (
    <Input
      {...rest}
      type="text"
      inputMode="decimal"
      value={text}
      onChange={(e) => {
        const t = e.target.value.replace(/[^0-9.]/g, "");
        setText(t);
        const n = parseFloat(t);
        if (!isNaN(n)) onChange(Math.round(n * 100));
        else if (t === "") onChange(0);
      }}
      onBlur={() => setText((pence / 100).toFixed(2))}
    />
  );
}

/** Whole-number field that lets you clear it and type freely; the stored value stays within min..max. */
export function NumberInput({ value, onChange, min = 0, max = 100000, ...rest }: InputProps & { value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  const [text, setText] = useState(String(value));
  return (
    <Input
      {...rest}
      type="text"
      inputMode="numeric"
      value={text}
      onChange={(e) => {
        const t = e.target.value.replace(/[^0-9]/g, "");
        setText(t);
        if (t !== "") onChange(Math.max(min, Math.min(max, parseInt(t, 10))));
      }}
      onBlur={() => setText(String(value))}
    />
  );
}
