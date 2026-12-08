"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Menu, MessageCircle, Phone, X } from "lucide-react";
import clsx from "clsx";
import { primaryNav } from "@/lib/links";
import { Logo } from "./Logo";

type Group = { slug: string; name: string; image: string; items: { slug: string; title: string }[] };

export function HeaderClient({ groups, phoneDisplay, phoneE164, whatsapp }: { groups: Group[]; phoneDisplay: string; phoneE164: string; whatsapp: string }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [peek, setPeek] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
  const openMega = () => { clearTimeout(closeTimer.current); setMega(true); };
  const closeMega = () => { closeTimer.current = setTimeout(() => setMega(false), 160); };
  const peekGroup = groups.find((g) => g.slug === peek) ?? groups[0];

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500",
        scrolled || mega ? "bg-porcelain/90 shadow-[0_1px_0_0_var(--color-line)] backdrop-blur-md" : "bg-transparent",
        mobile && "!bg-transparent !shadow-none",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-porcelain">
        Skip to content
      </a>
      <div className="wrap flex h-[76px] items-center justify-between gap-6">
        <Link href="/" className="relative z-10 flex shrink-0 items-center" aria-label="Amulya Clinic, home">
          <Logo tone={mobile ? "light" : "brand"} className="h-10 w-auto sm:h-11" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block" onMouseLeave={() => setHovered(null)}>
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {primaryNav.map((item) => {
              const isTreat = item.href === "/treatments";
              const on = (hovered ?? primaryNav.find((n) => active(n.href))?.href) === item.href;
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
                      "relative flex min-h-11 items-center whitespace-nowrap px-2.5 text-[0.9375rem] font-medium transition-colors xl:px-3.5",
                      active(item.href) ? "text-ink" : "text-body hover:text-ink",
                    )}
                  >
                    {item.label}
                    {on && (
                      <motion.span
                        layoutId="nav-mark"
                        className="absolute inset-x-2.5 bottom-1.5 h-px xl:inset-x-3.5"
                        style={{ backgroundImage: "linear-gradient(90deg, var(--color-lagoon) 55%, transparent 55%)", backgroundSize: "7px 1px" }}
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
          <a href={`tel:${phoneE164}`} className="hidden min-h-11 items-center gap-2 px-3 text-[0.9375rem] font-semibold text-ink transition-colors hover:text-lagoon-deep xl:flex">
            <Phone className="size-4 text-lagoon-deep" aria-hidden /> {phoneDisplay}
          </a>
          <Link href="/book-appointment" className="btn btn-primary hidden whitespace-nowrap sm:inline-flex">
            Book a consultation
          </Link>
          <button
            type="button"
            className={clsx(
              "relative z-10 grid size-12 place-items-center rounded-full border transition-colors lg:hidden",
              mobile ? "border-porcelain/30 text-porcelain" : "border-ink/15 bg-porcelain/70 text-ink",
            )}
            aria-label={mobile ? "Close menu" : "Open menu"}
            aria-expanded={mobile}
            aria-controls="mobile-menu"
            onClick={() => setMobile((v) => !v)}
          >
            {mobile ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Desktop mega menu: categories with a photograph that follows the pointer */}
      <AnimatePresence>
        {mega && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full hidden border-t border-line bg-porcelain shadow-[0_40px_60px_-40px_rgb(13_42_48/0.35)] lg:block"
            onMouseEnter={openMega}
            onMouseLeave={closeMega}
          >
            <div className="wrap grid grid-cols-12 gap-8 py-10">
              <div className="col-span-3">
                <div className="frame aspect-[4/5]">
                  {peekGroup && (
                    <Image key={peekGroup.slug} src={peekGroup.image} alt="" fill sizes="22vw" className="object-cover" />
                  )}
                </div>
              </div>
              <div className="col-span-9 grid grid-cols-3 content-start gap-x-10 gap-y-9">
                {groups.map((g) => (
                  <div key={g.slug} onMouseEnter={() => setPeek(g.slug)}>
                    <Link href={`/treatments?category=${g.slug}`} className="font-display text-[1.5rem] leading-tight text-ink hover:text-lagoon-deep" onFocus={() => setPeek(g.slug)}>
                      {g.name}
                    </Link>
                    <ul className="mt-3 space-y-1">
                      {g.items.map((t) => (
                        <li key={t.slug}>
                          <Link href={`/treatments/${t.slug}`} className="group inline-flex min-h-8 items-center gap-2 text-[0.9375rem] text-body hover:text-ink" onFocus={() => setPeek(g.slug)}>
                            <span className="h-px w-0 bg-lagoon transition-all duration-300 group-hover:w-3" />
                            {t.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="col-span-3 flex items-center justify-between border-t border-line pt-6">
                  <p className="text-[0.9375rem] text-muted">Every treatment starts with an in-person consultation with Dr. Sobti.</p>
                  <Link href="/treatments" className="link-draw text-[0.9375rem]">
                    See all treatments <ArrowUpRight className="size-4" aria-hidden />
                  </Link>
                </div>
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
            className="fixed inset-0 -z-10 overflow-y-auto bg-ink text-porcelain lg:hidden"
          >
            <div className="wrap flex min-h-full flex-col pt-28 pb-36">
              <ul>
                {[{ href: "/", label: "Home" }, ...primaryNav, { href: "/book-appointment", label: "Book a consultation" }].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={reduce ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + i * 0.045, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={item.href}
                      aria-current={active(item.href) && item.href !== "/" ? "page" : undefined}
                      className={clsx("block py-1.5 font-display text-[2.35rem] leading-tight", active(item.href) && item.href !== "/" ? "text-lagoon-soft" : "text-porcelain")}
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-3 pt-10">
                <a href={`tel:${phoneE164}`} className="btn btn-light w-full"><Phone className="size-4" aria-hidden /> Call {phoneDisplay}</a>
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-outline-light w-full"><MessageCircle className="size-4" aria-hidden /> Message on WhatsApp</a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
