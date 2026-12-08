import Link from "next/link";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileContactBar } from "@/components/site/MobileContactBar";
import { ContourArt } from "@/components/site/art";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="grain relative flex min-h-[85svh] items-center overflow-hidden bg-ivory pt-[76px]">
        <ContourArt seed="404-amulya" className="absolute -right-32 top-10 size-[42rem] opacity-70" />
        <div className="container-x relative py-24">
          <p className="eyebrow">Error 404</p>
          <h1 className="mt-6 max-w-3xl text-display text-forest-950">This page has <span className="italic text-bronze-700">moved</span> or no longer exists.</h1>
          <p className="mt-8 max-w-xl text-[1.1rem] leading-relaxed text-ink-soft">
            Our website has been rebuilt, so some older addresses have changed. You may find what you were looking for below.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/" className="btn btn-primary">Go to the homepage</Link>
            <Link href="/treatments" className="btn btn-ghost">Browse treatments</Link>
            <Link href="/contact" className="link-underline self-center">Contact the clinic</Link>
          </div>
        </div>
      </main>
      <Footer />
      <MobileContactBar />
    </>
  );
}
