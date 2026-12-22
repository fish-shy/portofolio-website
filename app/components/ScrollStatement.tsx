"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

interface ScrollStatementProps {
  eyebrow?: string;
  text: string;
  /** Words to set in the accent colour once they light up. */
  highlight?: string[];
}

function Word({ word, progress, range, accent }: { word: string; progress: MotionValue<number>; range: [number, number]; accent: boolean }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity }} className={accent ? "text-accent" : undefined}>
      {word}{" "}
    </motion.span>
  );
}

/**
 * A pinned statement that lights up word by word as the visitor scrolls, like the
 * reading slides on Apple's product pages. Reduced motion shows the text at full strength.
 */
export default function ScrollStatement({ eyebrow, text, highlight = [] }: ScrollStatementProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const words = text.split(" ");
  const marks = new Set(highlight.map((w) => w.toLowerCase()));

  return (
    <section ref={ref} className={reduce ? "px-5 py-24 sm:px-6 md:py-36" : "relative h-[220vh] px-5 sm:px-6"}>
      <div className={reduce ? "" : "sticky top-0 flex h-[100svh] items-center"}>
        <div className="mx-auto max-w-5xl">
          {eyebrow && <p className="mb-4 text-base font-semibold text-accent md:text-lg">{eyebrow}</p>}
          <p className="font-display text-[clamp(2rem,5.4vw,4.25rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">
            {reduce
              ? text
              : words.map((word, i) => {
                  const start = (i / words.length) * 0.8;
                  const end = start + 0.8 / words.length + 0.04;
                  return (
                    <Word
                      key={i}
                      word={word}
                      progress={scrollYProgress}
                      range={[start, end]}
                      accent={marks.has(word.replace(/[^\w]/g, "").toLowerCase())}
                    />
                  );
                })}
          </p>
        </div>
      </div>
    </section>
  );
}
