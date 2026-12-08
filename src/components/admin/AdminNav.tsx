"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import {
  CalendarCheck, ClipboardCheck, FileText, Gauge, Image as ImageIcon, LogOut, Mail, Menu, Search, Settings,
  ShieldCheck, Stethoscope, Type, UserRound, Users, X, QrCode,
} from "lucide-react";
import type { StaffRole } from "@/lib/auth";

const items: { href: string; label: string; icon: React.ElementType; roles: StaffRole[] }[] = [
  { href: "/admin", label: "Overview", icon: Gauge, roles: ["admin", "editor", "front_desk"] },
  { href: "/admin/appointments", label: "Appointment enquiries", icon: CalendarCheck, roles: ["admin", "front_desk"] },
  { href: "/admin/messages", label: "Contact messages", icon: Mail, roles: ["admin", "front_desk"] },
  { href: "/admin/treatments", label: "Treatments", icon: Stethoscope, roles: ["admin", "editor"] },
  { href: "/admin/articles", label: "Articles", icon: FileText, roles: ["admin", "editor"] },
  { href: "/admin/media", label: "Media library", icon: ImageIcon, roles: ["admin", "editor"] },
  { href: "/admin/doctor", label: "Doctor profile", icon: UserRound, roles: ["admin", "editor"] },
  { href: "/admin/content", label: "Website content", icon: Type, roles: ["admin", "editor"] },
  { href: "/admin/seo", label: "SEO", icon: Search, roles: ["admin", "editor"] },
  { href: "/admin/campaign-links", label: "Campaign links", icon: QrCode, roles: ["admin", "editor", "front_desk"] },
  { href: "/admin/approvals", label: "Approval items", icon: ClipboardCheck, roles: ["admin", "editor", "front_desk"] },
  { href: "/admin/settings", label: "Clinic settings", icon: Settings, roles: ["admin"] },
  { href: "/admin/users", label: "Staff accounts", icon: Users, roles: ["admin"] },
  { href: "/admin/audit", label: "Activity log", icon: ShieldCheck, roles: ["admin"] },
];

export function AdminNav({ role, name, signOut }: { role: StaffRole; name: string; signOut: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const visible = items.filter((i) => i.roles.includes(role));
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <>
      <div className="flex items-center justify-between border-b border-line bg-forest-950 px-4 py-3 text-ivory lg:hidden">
        <span className="font-serif text-xl">Amulya Clinic · Admin</span>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Toggle navigation" className="rounded p-1.5">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <aside className={clsx("bg-forest-950 text-ivory/80 lg:sticky lg:top-0 lg:block lg:h-svh lg:overflow-y-auto", open ? "block" : "hidden")}>
        <div className="hidden px-6 pt-7 pb-6 lg:block">
          <p className="font-serif text-2xl text-ivory">Amulya Clinic</p>
          <p className="text-xs tracking-[0.18em] text-bronze-300 uppercase">Admin</p>
        </div>
        <nav aria-label="Admin" className="px-3 pb-4">
          <ul className="space-y-0.5">
            {visible.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={clsx("flex items-center gap-3 rounded-md px-3 py-2 text-sm", isActive(href) ? "bg-forest-800 text-ivory" : "hover:bg-forest-900 hover:text-ivory")}
                >
                  <Icon className="size-4 shrink-0" aria-hidden /> {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-ivory/10 px-6 py-5 text-xs">
          <p className="truncate text-ivory">{name}</p>
          <p className="mt-0.5 text-ivory/50 capitalize">{role.replace("_", " ")}</p>
          <div className="mt-4 flex items-center justify-between">
            <Link href="/" target="_blank" className="text-bronze-300 hover:text-ivory">View website ↗</Link>
            <form action={signOut}>
              <button type="submit" className="flex items-center gap-1.5 text-ivory/70 hover:text-ivory"><LogOut className="size-3.5" aria-hidden />Sign out</button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}
