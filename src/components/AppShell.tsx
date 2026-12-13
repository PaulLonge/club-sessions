"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Bell, CalendarDays, Info, LayoutDashboard, Ticket, Repeat2, LogOut, UserPlus, Check } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { Avatar, BottomSheet, inkFor } from "@/components/kit";
import { currentUser, signIn, useApp } from "@/lib/store";
import { MEMBER_LABEL } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: ReactNode }) {
  const s = useApp();
  const pathname = usePathname();
  const [switcher, setSwitcher] = useState(false);

  const club = s?.club;
  const me = s ? currentUser(s) : undefined;
  const isAdmin = me?.role === "admin";
  const unread = s && me ? s.notices.filter((n) => n.userId === me.id && !n.read).length : 0;

  // Club colours drive the whole theme.
  useEffect(() => {
    const root = document.documentElement.style;
    const primary = club?.primary ?? "#1e3a8a";
    const accent = club?.accent ?? "#f59e0b";
    root.setProperty("--primary", primary);
    root.setProperty("--primary-foreground", inkFor(primary));
    root.setProperty("--ring", primary);
    root.setProperty("--brand-accent", accent);
    root.setProperty("--brand-accent-ink", inkFor(accent));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", primary);
    document.title = club ? `${club.name}: sessions` : "Club Sessions";
  }, [club?.primary, club?.accent, club?.name, club]);

  if (!s) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 px-4 pt-20" aria-busy>
        <div className="h-8 w-2/3 animate-pulse rounded-lg bg-muted" />
        <div className="h-28 animate-pulse rounded-2xl bg-muted" />
        <div className="h-28 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  const tabs = [
    { href: "/", label: "Sessions", icon: CalendarDays, match: (p: string) => p === "/" || p.startsWith("/sessions") },
    { href: "/me", label: "My bookings", icon: Ticket, match: (p: string) => p.startsWith("/me") },
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: LayoutDashboard, match: (p: string) => p.startsWith("/admin") }] : []),
    { href: "/info", label: "Info", icon: Info, match: (p: string) => p.startsWith("/info") || p.startsWith("/legal") || p.startsWith("/going-live") },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 bg-primary text-primary-foreground shadow-sm">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-accent font-heading text-sm font-extrabold text-brand-accent-ink">
              {club ? club.name.replace(/[^A-Z]/g, "").slice(0, 2) || club.name.slice(0, 2) : "CS"}
            </span>
            <span className="line-clamp-2 font-heading text-sm leading-tight font-bold sm:line-clamp-1 sm:text-base">{club?.name ?? "Club Sessions"}</span>
          </Link>
          <nav className="ml-6 hidden items-center gap-1 md:flex">
            {tabs.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium opacity-80 hover:opacity-100",
                  t.match(pathname) && "bg-white/15 opacity-100",
                )}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            {me && (
              <Link href="/me#notices" className="relative grid size-11 place-items-center rounded-full hover:bg-white/10" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
                <Bell className="size-5" />
                {unread > 0 && (
                  <span className="absolute top-1.5 right-1.5 grid min-w-5 place-items-center rounded-full bg-brand-accent px-1 text-[11px] font-bold text-brand-accent-ink">{unread}</span>
                )}
              </Link>
            )}
            {club && (
              <button
                onClick={() => setSwitcher(true)}
                className="grid size-11 place-items-center rounded-full hover:bg-white/10"
                aria-label="Switch demo user"
              >
                {me ? <span className="rounded-full ring-2 ring-white/80"><Avatar user={me} size={32} /></span> : <UserPlus className="size-5" />}
              </button>
            )}
          </div>
        </div>
        {club && (
          <div className="bg-brand-accent text-brand-accent-ink">
            <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-1.5 text-[13px]">
              <span className="rounded bg-black/10 px-1.5 py-0.5 text-[11px] font-bold tracking-wide uppercase">Demo</span>
              <span className="truncate">
                {me ? (
                  <>
                    Viewing as <b>{me.name}</b>
                    <span className="hidden sm:inline"> ({me.role === "admin" ? "club admin" : MEMBER_LABEL[me.memberType].toLowerCase()})</span>
                  </>
                ) : (
                  "Not signed in"
                )}
              </span>
              <button onClick={() => setSwitcher(true)} className="-my-1.5 ml-auto shrink-0 px-1 py-2.5 font-semibold underline underline-offset-2">
                Switch user
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-10 animate-pop" key={pathname}>
        {children}
      </main>

      <Footer />

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur md:hidden" aria-label="Main">
        <div className="mx-auto grid max-w-lg" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map((t) => {
            const active = t.match(pathname);
            return (
              <Link key={t.href} href={t.href} className="flex flex-col items-center gap-0.5 py-2" aria-current={active ? "page" : undefined}>
                <span className={cn("grid h-8 w-14 place-items-center rounded-full transition-colors", active ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
                  <t.icon className="size-5" aria-hidden />
                </span>
                <span className={cn("text-[11px] font-medium", active ? "text-foreground" : "text-muted-foreground")}>{t.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <UserSwitcher open={switcher} onClose={() => setSwitcher(false)} />
      <Toaster position="top-center" richColors />
    </div>
  );
}

function UserSwitcher({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useApp();
  if (!s) return null;
  const admins = s.users.filter((u) => u.role === "admin");
  const players = s.users.filter((u) => u.role === "player");
  const pick = (id: string | null) => {
    signIn(id);
    onClose();
  };
  const Row = ({ u, hint }: { u: (typeof s.users)[number]; hint: string }) => (
    <button onClick={() => pick(u.id)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-muted">
      <Avatar user={u} size={36} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{u.name}</span>
        <span className="block truncate text-xs text-muted-foreground">{hint}</span>
      </span>
      {s.currentUserId === u.id && <Check className="size-5 text-primary" aria-label="Current" />}
    </button>
  );
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Who are you in the demo?"
      description="The real app has proper logins. In the demo you can jump between the club admin and any player to see both sides."
    >
      <p className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Club admin</p>
      {admins.map((u) => (
        <Row key={u.id} u={u} hint="Sets up sessions, sees bookings and payments" />
      ))}
      <p className="mt-4 mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Players</p>
      <div className="max-h-[38dvh] overflow-y-auto">
        {players.map((u) => (
          <Row
            key={u.id}
            u={u}
            hint={`${MEMBER_LABEL[u.memberType]}${s.credit[u.id] ? ` · £${(s.credit[u.id] / 100).toFixed(2)} credit` : ""}${u.id === "sam" ? " · new, first session free" : ""}`}
          />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link href="/signup" onClick={onClose} className="flex h-11 items-center justify-center gap-2 rounded-lg border bg-background text-sm font-medium hover:bg-muted">
          <UserPlus className="size-4" /> New player
        </Link>
        <button onClick={() => pick(null)} className="flex h-11 items-center justify-center gap-2 rounded-lg border bg-background text-sm font-medium hover:bg-muted">
          <LogOut className="size-4" /> Sign out
        </button>
      </div>
    </BottomSheet>
  );
}

function Footer() {
  const s = useApp();
  const club = s?.club;
  return (
    <footer className="border-t bg-card pb-24 md:pb-0">
      <div className="mx-auto max-w-3xl px-4 py-6 text-sm text-muted-foreground">
        <div className="rounded-xl bg-muted p-3 text-[13px] leading-relaxed">
          <p className="flex items-center gap-1.5 font-semibold text-foreground">
            <Repeat2 className="size-4" /> This is a demo
          </p>
          <p className="mt-1">
            Everything you do stays in this browser and no real money moves. Going live needs a Stripe account (free; 1.5% + 20p per UK card
            payment) and Vercel Pro hosting ($20/month), or free hosting on Cloudflare.{" "}
            <Link href="/going-live" className="font-semibold text-primary underline">
              What it takes to go live
            </Link>
          </p>
        </div>
        <nav className="mt-3 flex flex-wrap gap-x-4 [&_a]:inline-block [&_a]:py-2" aria-label="Legal">
          <Link href="/legal/terms" className="hover:text-foreground">Booking terms</Link>
          <Link href="/legal/refunds" className="hover:text-foreground">Cancellations &amp; refunds</Link>
          <Link href="/legal/privacy" className="hover:text-foreground">Privacy</Link>
          <Link href="/legal/safeguarding" className="hover:text-foreground">Safeguarding</Link>
          <Link href="/legal/participation" className="hover:text-foreground">Risk &amp; participation</Link>
          <Link href="/legal/cookies" className="hover:text-foreground">Cookies</Link>
          <Link href="/going-live" className="hover:text-foreground">Going live</Link>
        </nav>
        <p className="mt-4 text-xs">{club ? `© ${new Date().getFullYear()} ${club.name}` : "Club Sessions"} · Payments by Stripe when live</p>
      </div>
    </footer>
  );
}
