import Image from "next/image";
import { Breadcrumbs } from "./seo";
import { EnterWords } from "./enter";
import { MarkingLine } from "./MarkingLine";
import type { Art } from "@/content/art";

/**
 * Inner-page hero. With a picture it fills the first screen as a split; without one it is a
 * compact title block. Enters once on load (words rise, picture wipes up, marking line draws).
 */
export function PageHero({
  title, intro, crumbs, siteUrl, image, imagePriority = true, children, kicker,
}: {
  title: string;
  intro?: string;
  crumbs: { name: string; href: string }[];
  siteUrl: string;
  image?: Art;
  imagePriority?: boolean;
  kicker?: string;
  children?: React.ReactNode;
  /** @deprecated kept for older call sites */
  eyebrow?: string;
  /** @deprecated kept for older call sites */
  italic?: string[];
}) {
  if (!image) {
    return (
      <section className="relative overflow-hidden pt-[76px]">
        <div className="wrap relative pb-14 pt-12 lg:pb-20 lg:pt-20">
          <Breadcrumbs items={crumbs} siteUrl={siteUrl} />
          {kicker && <p className="kicker mt-10 enter-fade" style={{ "--d": "0.1s" } as React.CSSProperties}>{kicker}</p>}
          <h1 className={`${kicker ? "mt-4" : "mt-10"} max-w-5xl text-display`}><EnterWords text={title} /></h1>
          {intro && <p className="enter-fade mt-8 max-w-2xl text-lead text-body" style={{ "--d": "0.55s" } as React.CSSProperties}>{intro}</p>}
          {children}
          <MarkingLine d="M0 20 C 300 -10, 700 50, 1200 14" viewBox="0 0 1200 40" className="mt-14 h-6 w-full max-w-3xl" />
        </div>
      </section>
    );
  }
  return (
    <section className="relative overflow-hidden pt-[76px]">
      <div className="wrap grid min-h-[calc(100svh-76px)] items-center gap-10 pb-14 pt-8 lg:grid-cols-12 lg:gap-8 lg:pb-16">
        <div className="lg:col-span-6">
          <Breadcrumbs items={crumbs} siteUrl={siteUrl} />
          {kicker && <p className="kicker mt-10 enter-fade" style={{ "--d": "0.1s" } as React.CSSProperties}>{kicker}</p>}
          <h1 className={`${kicker ? "mt-4" : "mt-10"} text-display`}><EnterWords text={title} /></h1>
          {intro && <p className="enter-fade mt-8 max-w-xl text-lead text-body" style={{ "--d": "0.55s" } as React.CSSProperties}>{intro}</p>}
          {children}
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="frame enter-wipe aspect-[4/5] max-h-[78svh] w-full lg:ml-auto lg:max-w-[560px]">
            <Image src={image.src} alt={image.alt} fill priority={imagePriority} sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
}
