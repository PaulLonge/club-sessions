"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/kit";
import { currentUser, signIn, useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/series", label: "Sessions" },
  { href: "/admin/venues", label: "Venues" },
  { href: "/admin/players", label: "Players" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = useApp();
  const pathname = usePathname();
  if (!s) return null;
  const me = currentUser(s);
  if (!s.club) return <EmptyState title="No club yet" action={<Link href="/" className="font-semibold text-primary underline">Get started</Link>} />;
  if (me?.role !== "admin") {
    const admin = s.users.find((u) => u.role === "admin");
    return (
      <EmptyState
        icon={<ShieldAlert className="size-6" />}
        title="Club admins only"
        body="In the live app this needs an admin login with two-step sign-in."
        action={admin && <Button onClick={() => signIn(admin.id)}>Switch to {admin.name} (demo)</Button>}
      />
    );
  }
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" || pathname.startsWith("/admin/sessions") : pathname.startsWith(href));
  return (
    <>
      <nav className="-mx-4 mb-5 flex gap-1 overflow-x-auto border-b px-4 [mask-image:linear-gradient(to_right,black_80%,transparent)] [scrollbar-width:none] sm:mx-0 sm:px-0 sm:[mask-image:none]" aria-label="Admin">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              "relative shrink-0 px-3 py-3 text-sm font-medium text-muted-foreground hover:text-foreground",
              active(t.href) && "text-foreground after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {children}
    </>
  );
}
