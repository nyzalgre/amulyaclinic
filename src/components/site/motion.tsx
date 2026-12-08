"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image, { type ImageProps } from "next/image";
import { useRef } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

/** Fades and lifts content into view once. No-op for reduced-motion users. */
export function Reveal({
  children, delay = 0, className, as = "div", y = 24,
}: { children: React.ReactNode; delay?: number; className?: string; as?: "div" | "section" | "li" | "p"; y?: number }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  if (reduce) return <M className={className}>{children}</M>;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </M>
  );
}

/** Splits a heading into words that rise in sequence. */
export function RevealWords({ text, className, italic }: { text: string; className?: string; italic?: string[] }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((w, i) => {
        const isItalic = italic?.includes(w.replace(/[.,]/g, ""));
        return (
          <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-top">
            <motion.span
              className={`inline-block ${isItalic ? "italic text-bronze-700" : ""}`}
              initial={reduce ? false : { y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1, delay: 0.1 + i * 0.06, ease }}
            >
              {w}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/** Image that drifts slightly against the scroll direction inside a cropped frame. */
export function ParallaxImage({ className, strength = 60, ...img }: ImageProps & { strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength]);
  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ""}`}>
      <motion.div style={reduce ? undefined : { y }} className="absolute -inset-y-[70px] inset-x-0">
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <Image {...img} fill className="object-cover" />
      </motion.div>
    </div>
  );
}
