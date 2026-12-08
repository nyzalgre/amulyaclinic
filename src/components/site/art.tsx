/**
 * Abstract, brand-coloured artwork generated from a string (no stock imagery).
 * Contour lines are deterministic per seed, so every treatment has its own quiet motif.
 */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function ContourArt({ seed, className, tone = "light" }: { seed: string; className?: string; tone?: "light" | "dark" }) {
  const rnd = hash(seed);
  const cx = 30 + rnd() * 40;
  const cy = 30 + rnd() * 40;
  const lobes = 3 + Math.floor(rnd() * 3);
  const phase = rnd() * Math.PI * 2;
  const rings = 11;
  const paths: string[] = [];
  for (let r = 0; r < rings; r++) {
    const radius = 6 + r * 6.2;
    const amp = 1.2 + r * 0.5;
    let d = "";
    for (let a = 0; a <= 64; a++) {
      const t = (a / 64) * Math.PI * 2;
      const rr = radius + amp * Math.sin(lobes * t + phase + r * 0.35);
      const x = cx + rr * Math.cos(t);
      const y = cy + rr * Math.sin(t) * 0.86;
      d += `${a ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
    }
    paths.push(d + "Z");
  }
  const stroke = tone === "dark" ? "#c9a97a" : "#1f5047";
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={i % 4 === 0 ? "#a8794a" : stroke} strokeOpacity={tone === "dark" ? 0.5 : 0.28} strokeWidth={i % 4 === 0 ? 0.35 : 0.22} />
      ))}
      <circle cx={cx} cy={cy} r="1.2" fill="#a8794a" />
    </svg>
  );
}

/** Slow-drawing flowing lines behind hero sections (inspired by the "background paths" pattern). */
export function FlowLines({ className }: { className?: string }) {
  const lines = Array.from({ length: 14 }, (_, i) => {
    const o = i * 9;
    return `M-40 ${180 + o} C 220 ${40 + o}, 420 ${360 - o}, 720 ${150 + o * 0.6} S 1180 ${30 + o}, 1500 ${210 - o * 0.4}`;
  });
  return (
    <svg viewBox="0 0 1440 520" preserveAspectRatio="none" className={className} aria-hidden>
      {lines.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={i % 5 === 0 ? "#a8794a" : "#1f5047"}
          strokeOpacity={0.09 + (i % 5 === 0 ? 0.12 : 0)}
          strokeWidth={0.8}
          style={{ strokeDasharray: 1700, ["--len" as string]: 1700, animation: `draw ${7 + i * 0.4}s cubic-bezier(.22,1,.36,1) ${i * 0.08}s both` }}
        />
      ))}
    </svg>
  );
}
