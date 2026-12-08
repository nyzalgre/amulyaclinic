"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Menu, Phone, X } from "lucide-react";
import clsx from "clsx";
import { primaryNav } from "@/lib/links";

type Group = { slug: string; name: string; items: { slug: string; title: string }[] };

export function HeaderClient({ groups, phoneDisplay, phoneE164 }: { groups: Group[]; phoneDisplay: string; phoneE164: string }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMega(false);
    setMobile(false);
  }

  useEffect(() => {
    document.documentElement.style.overflow = mobile ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (setMega(false), setMobile(false));
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobile]);

  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");
  // Treatment pages open on a dark hero: use light text until the header becomes solid.
  const onDark = /^\/treatments\/[^/]+$/.test(pathname) && !scrolled && !mega && !mobile;
  const openMega = () => { clearTimeout(closeTimer.current); setMega(true); };
  const closeMega = () => { closeTimer.current = setTimeout(() => setMega(false), 140); };

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500",
        scrolled || mega ? "bg-paper/92 shadow-[0_1px_0_0_var(--color-line)] backdrop-blur-md" : "bg-transparent",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-ivory focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="container-x flex h-[76px] items-center justify-between gap-6">
        <Link href="/" className="relative z-10 flex shrink-0 items-center" aria-label="Amulya Clinic — home">
          <Image src="/brand/amulya-clinic-logo.png" alt="Amulya Clinic" width={240} height={71} priority className="h-9 w-auto sm:h-10" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block" onMouseLeave={() => setHovered(null)}>
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => {
              const isTreat = item.href === "/treatments";
              return (
                <li
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => { setHovered(item.href); if (isTreat) openMega(); }}
                  onMouseLeave={() => isTreat && closeMega()}
                >
                  <Link
                    href={item.href}
                    aria-current={active(item.href) ? "page" : undefined}
                    aria-expanded={isTreat ? mega : undefined}
                    aria-haspopup={isTreat ? "true" : undefined}
                    onFocus={() => isTreat && openMega()}
                    className={clsx(
                      "relative block px-3.5 py-2 text-[0.9rem] font-medium transition-colors",
                      onDark
                        ? active(item.href) ? "text-ivory" : "text-ivory/75 hover:text-ivory"
                        : active(item.href) ? "text-forest-950" : "text-ink-soft hover:text-forest-950",
                    )}
                  >
                    {item.label}
                    {(hovered ?? (primaryNav.find((n) => active(n.href))?.href)) === item.href && (
                      <motion.span
                        layoutId="nav-limelight"
                        className="absolute inset-x-3.5 -bottom-0.5 h-px bg-bronze-500"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a href={`tel:${phoneE164}`} className={clsx("hidden items-center gap-2 px-3 text-[0.88rem] font-semibold xl:flex", onDark ? "text-ivory" : "text-forest-900")}>
            <Phone className="size-4" aria-hidden /> {phoneDisplay}
          </a>
          <Link href="/book-appointment" className={clsx("btn hidden py-3 sm:inline-flex", onDark ? "btn-bronze" : "btn-primary")}>
            Book a consultation
          </Link>
          <button
            type="button"
            className={clsx("relative z-10 grid size-11 place-items-center rounded-full border lg:hidden", mobile ? "border-ivory/30 text-ivory" : onDark ? "border-ivory/30 text-ivory" : "border-forest-900/15 text-forest-950")}
            aria-label={mobile ? "Close menu" : "Open menu"}
            aria-expanded={mobile}
            aria-controls="mobile-menu"
            onClick={() => setMobile((v) => !v)}
          >
            {mobile ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Desktop mega menu */}
      <AnimatePresence>
        {mega && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full hidden border-t border-line bg-paper shadow-[0_30px_60px_-30px_rgba(16,48,42,0.35)] lg:block"
            onMouseEnter={openMega}
            onMouseLeave={closeMega}
          >
            <div className="container-x grid grid-cols-12 gap-8 py-10">
              <div className="col-span-3 border-r border-line pr-8">
                <p className="eyebrow">Treatments</p>
                <p className="mt-4 font-serif text-[2rem] leading-tight text-forest-950">Every treatment begins with a consultation.</p>
                <Link href="/treatments" className="link-underline mt-6 text-sm">
                  View all treatments <ArrowUpRight className="size-4" />
                </Link>
              </div>
              <div className="col-span-9 grid grid-cols-3 gap-x-8 gap-y-7">
                {groups.map((g) => (
                  <div key={g.slug}>
                    <p className="text-[0.72rem] font-semibold tracking-[0.18em] text-muted uppercase">{g.name}</p>
                    <ul className="mt-3 space-y-1.5">
                      {g.items.map((t) => (
                        <li key={t.slug}>
                          <Link href={`/treatments/${t.slug}`} className="group inline-flex items-center gap-2 text-[0.95rem] text-ink-soft hover:text-forest-950">
                            <span className="h-px w-0 bg-bronze-500 transition-all duration-300 group-hover:w-3" />
                            {t.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            id="mobile-menu"
            initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? undefined : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-0 overflow-y-auto bg-forest-950 text-ivory lg:hidden"
          >
            <div className="container-x flex min-h-full flex-col pt-28 pb-32">
              <ul className="space-y-1">
                {[{ href: "/", label: "Home" }, ...primaryNav, { href: "/book-appointment", label: "Book a consultation" }].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={reduce ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={item.href}
                      className={clsx("block py-2 font-serif text-[2.4rem] leading-tight", active(item.href) ? "text-bronze-300" : "text-ivory")}
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto pt-10 text-sm text-ivory/70">
                <a href={`tel:${phoneE164}`} className="flex items-center gap-2 text-base text-ivory">
                  <Phone className="size-4" /> {phoneDisplay}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
