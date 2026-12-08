import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileContactBar } from "@/components/site/MobileContactBar";
import { art } from "@/content/art";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="pt-[76px]">
        <div className="wrap grid min-h-[calc(100svh-76px)] items-center gap-10 py-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="kicker">Page not found</p>
            <h1 className="mt-4 text-headline">This page has moved or no longer exists</h1>
            <p className="mt-6 max-w-xl text-lead text-body">
              The clinic&apos;s website has been rebuilt, so some older addresses have changed. One of these should get you where you were going.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/" className="btn btn-primary">Go to the home page</Link>
              <Link href="/treatments" className="btn btn-secondary">Browse treatments</Link>
              <Link href="/contact" className="btn btn-secondary">Contact the clinic</Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="frame aspect-[4/5] max-h-[70svh] w-full"><Image src={art.face.src} alt="" fill sizes="(min-width:1024px) 36vw, 92vw" className="object-cover" /></div>
          </div>
        </div>
      </main>
      <Footer />
      <MobileContactBar />
    </>
  );
}
