"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

function wrap(min: number, max: number, v: number) {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
}

/** A row of words that drifts on its own and speeds up, reverses and leans with the scroll. */
function Row({ items, base }: { items: string[]; base: number }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const skew = useTransform(velocity, [-2000, 2000], [8, -8]);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    const move = dir.current * base * (delta / 1000) * (1 + Math.abs(f));
    x.set(wrap(-50, 0, x.get() + move));
  });

  const translate = useTransform(x, (v) => `${v}%`);
  const line = [...items, ...items];
  return (
    <motion.div style={{ x: translate, skewX: reduce ? 0 : skew }} className="flex w-max whitespace-nowrap">
      {line.map((w, i) => (
        <span
          key={i}
          className="flex items-center font-display text-[clamp(2.5rem,7vw,6rem)] font-bold leading-none tracking-[-0.035em] text-ink"
        >
          {w}
          <span aria-hidden="true" className="mx-6 inline-block h-3 w-3 rounded-full bg-accent md:mx-10 md:h-4 md:w-4" />
        </span>
      ))}
    </motion.div>
  );
}

export default function Marquee() {
  return (
    <section aria-label="Tools I use" className="overflow-hidden py-16 md:py-24">
      <div className="space-y-3 md:space-y-5">
        <Row base={-3} items={["Next.js", "Flutter", "Node.js", "PostgreSQL", "TypeScript", "Prisma"]} />
        <div className="opacity-30">
          <Row base={3} items={["Nuxt.js", "React", "Express", "Supabase", "Tailwind", "Python"]} />
        </div>
      </div>
    </section>
  );
}
