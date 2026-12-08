import Image from "next/image";
import { siteUrl } from "@/lib/env";
import { pageMetadata } from "@/lib/metadata";
import { art } from "@/content/art";
import { PageHero } from "@/components/site/PageHero";

export async function generateMetadata() {
  return pageMetadata({ path: "/image-credits", title: "Image credits", description: "Where the images on the Amulya Clinic website come from." });
}

export default function ImageCreditsPage() {
  return (
    <>
      <PageHero
        title="Where our images come from"
        intro="We want you to know what you are looking at. Photographs of Dr. Sobti are real. Every other picture on this site is an illustration."
        crumbs={[{ name: "Image credits", href: "/image-credits" }]}
        siteUrl={siteUrl}
      />
      <section className="border-t border-line py-14 lg:py-20">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="prose-clinic lg:col-span-6">
            <h2>Photographs of Dr. Sobti</h2>
            <p>The portraits and the consultation photograph are real photographs supplied by the clinic or published on its previous website. On some pages the plain wall behind Dr. Sobti has been recoloured to match the site; nothing about him has been changed.</p>
            <h2>Sculpture and still-life images</h2>
            <p>The plaster and marble sculptures, surgical instruments, fabric and seedling images were generated with an AI image tool (Higgsfield) in December 2026. The 3D face on the home page is also generated from an AI-made depth map.</p>
            <p>None of these images shows a real person, a patient, a treatment result or the clinic&apos;s rooms, and none should be read as one. They illustrate areas of the body and the care involved in surgery.</p>
            <h2>The logo</h2>
            <p>The Amulya Clinic logo is the clinic&apos;s own, redrawn as a vector so it stays sharp on every screen.</p>
          </div>
          <ul className="grid grid-cols-3 gap-3 lg:col-span-5 lg:col-start-8">
            {Object.values(art).map((a) => (
              <li key={a.src} className="frame aspect-square"><Image src={a.src} alt={a.alt} fill sizes="160px" className="object-cover" /></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
