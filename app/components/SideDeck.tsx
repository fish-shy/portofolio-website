"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Pins a row of full-screen panels and slides them sideways as the visitor scrolls, like the
 * project deck. On narrow screens, and with reduced motion, the panels simply stack.
 */
export default function SideDeck({ children }: { children: ReactNode }) {
  const panels = Children.toArray(children);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 640px)");
    setWide(mq.matches);
    const on = (e: MediaQueryListEvent) => setWide(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = panels.length;
  const x = useTransform(scrollYProgress, [0.1, 0.9], ["0vw", `-${(n - 1) * 100}vw`]);
  const dots = useTransform(scrollYProgress, [0.1, 0.9], [0, n - 1]);
  const [active, setActive] = useState(0);
  useEffect(() => dots.on("change", (v) => setActive(Math.round(v))), [dots]);

  // In-page links to a section inside a panel (like Contact in the header) scroll to the
  // point where that panel is on screen, since the panels sit side by side.
  useEffect(() => {
    if (!wide || reduce) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      const el = ref.current;
      if (!a || !el) return;
      const target = document.getElementById(a.getAttribute("href")!.slice(1));
      if (!target || !el.contains(target)) return;
      const panelsEls = Array.from(el.querySelectorAll("[data-panel]"));
      const i = panelsEls.findIndex((p) => p.contains(target));
      if (i < 0) return;
      e.preventDefault();
      const top = el.getBoundingClientRect().top + window.scrollY;
      const span = el.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + span * (0.1 + (0.8 * i) / Math.max(n - 1, 1)), behavior: "smooth" });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [wide, reduce, n]);

  // The ref stays on a real element in both layouts, so the scroll tracking is always attached.
  if (!wide || reduce) return <div ref={ref}>{panels}</div>;

  return (
    <div ref={ref} style={{ height: `${n * 100}vh` }} className="relative">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div style={{ x }} className="flex h-full w-max">
          {panels.map((p, i) => (
            <div key={i} data-panel className="flex h-full w-screen shrink-0 items-center overflow-hidden pt-12">
              <div className="w-full">{p}</div>
            </div>
          ))}
        </motion.div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-6 flex justify-center gap-2">
          {panels.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-8 bg-accent" : "w-1.5 bg-line"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
