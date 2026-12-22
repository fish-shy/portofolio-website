"use client";

import { motion, useReducedMotion } from "framer-motion";

/** A heading whose words rise one after another from behind a mask, the first time it is seen. */
export default function SplitTitle({ text, className = "" }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] align-bottom -mb-[0.12em]">
          <motion.span
            className="inline-block"
            initial={{ y: reduce ? 0 : "110%", opacity: reduce ? 0 : 1, rotate: reduce ? 0 : 4 }}
            whileInView={{ y: "0%", opacity: 1, rotate: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={reduce ? { duration: 0.2 } : { type: "spring", bounce: 0, duration: 0.9, delay: i * 0.06 }}
          >
            {w}
            {i < words.length - 1 ? "\u00a0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
