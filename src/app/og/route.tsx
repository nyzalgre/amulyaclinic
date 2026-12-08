import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LOGO_PATH, LOGO_VIEWBOX } from "@/components/site/logo-path";

/**
 * Branded 1200×630 share image for any page: /og?title=…&kicker=…&img=face
 * Only bundled pictures can be used (img is checked against a fixed list).
 */
const PICTURES = new Set(["face", "profile", "body", "chest", "hair", "hand", "suture", "silk", "tools", "eyes", "sprout", "marker", "aftercare", "cheek", "jaw", "flank", "waist", "malechest", "ink", "loupe", "wrist", "dimple", "abdomen", "doctor"]);
const dir = join(process.cwd(), "assets/og");
let fonts: Promise<[Buffer, Buffer]> | null = null;
const loadFonts = () => (fonts ??= Promise.all([readFile(join(dir, "bodoni-moda-latin-500-normal.woff")), readFile(join(dir, "hanken-grotesk-latin-600-normal.woff"))]));

export async function GET(req: Request) {
  const url = new URL(req.url);
  const title = (url.searchParams.get("title") ?? "Plastic, cosmetic and reconstructive surgery in New Delhi").slice(0, 110);
  const kicker = (url.searchParams.get("kicker") ?? "Amulya Clinic, East Patel Nagar").slice(0, 60);
  const imgKey = url.searchParams.get("img") ?? "doctor";
  const pic = PICTURES.has(imgKey) ? imgKey : "doctor";
  const [[serif, sans], photo] = await Promise.all([loadFonts(), readFile(join(dir, `${pic}.jpg`))]);
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;
  const size = title.length > 70 ? 54 : title.length > 44 ? 64 : 76;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f4f8f8" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 56px 52px 64px" }}>
          <svg viewBox={LOGO_VIEWBOX} width={250} height={74}>
            <path d={LOGO_PATH} fill="#17a3b9" fillRule="evenodd" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Hanken", fontSize: 26, color: "#0b7184" }}>{kicker}</div>
            <div style={{ fontFamily: "Bodoni", fontSize: size, lineHeight: 1.05, color: "#0d2a30", marginTop: 18, letterSpacing: -1 }}>{title}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: "Hanken", fontSize: 22, color: "#2b444a" }}>
            <div style={{ width: 120, height: 2, backgroundImage: "linear-gradient(90deg, #22a9c1 50%, transparent 50%)", backgroundSize: "14px 2px" }} />
            Dr. Charanjeev Sobti, Amulya Clinic
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoSrc} width={500} height={630} alt="" style={{ objectFit: "cover" }} />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Bodoni", data: serif, weight: 500, style: "normal" },
        { name: "Hanken", data: sans, weight: 600, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
    },
  );
}
