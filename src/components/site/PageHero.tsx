import { Breadcrumbs } from "./seo";
import { FlowLines } from "./art";
import { Reveal, RevealWords } from "./motion";

export function PageHero({
  eyebrow, title, intro, crumbs, siteUrl, italic, children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  crumbs: { name: string; href: string }[];
  siteUrl: string;
  italic?: string[];
  children?: React.ReactNode;
}) {
  return (
    <section className="grain relative overflow-hidden bg-ivory pt-[76px]">
      <FlowLines className="absolute inset-x-0 top-10 h-[360px] w-full opacity-70" />
      <div className="container-x relative pb-16 pt-12 lg:pb-24 lg:pt-20">
        <Breadcrumbs items={crumbs} siteUrl={siteUrl} />
        <Reveal><p className="eyebrow mt-10">{eyebrow}</p></Reveal>
        <h1 className="mt-5 max-w-5xl text-headline text-forest-950 lg:text-[clamp(3rem,1.5rem+4.5vw,5.75rem)]">
          <RevealWords text={title} italic={italic} />
        </h1>
        {intro && (
          <Reveal delay={0.4}><p className="mt-8 max-w-2xl text-[1.1rem] leading-relaxed text-ink-soft">{intro}</p></Reveal>
        )}
        {children}
      </div>
    </section>
  );
}
