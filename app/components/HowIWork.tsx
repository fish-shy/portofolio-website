"use client";

import dynamic from "next/dynamic";
import { Component, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const PhoneScene = dynamic(() => import("./Device3D").then((m) => m.PhoneScene), { ssr: false, loading: () => null });

const steps = [
  { label: "Data", title: "Clean data models.", body: "Tables and relations planned first, so the app grows without rewrites." },
  { label: "API", title: "APIs that hold up.", body: "Typed endpoints with clear responses that web and mobile can both rely on." },
  { label: "Screen", title: "Screens that feel quick.", body: "Interfaces that respond the moment you tap, on the web and on phones." },
];

/**
 * How I work, told as three slides. The section is pinned while a 3D phone shows each layer
 * on its screen in turn: the data model, the API, then the finished app. The step text
 * beside it follows along. Reduced motion lists the steps and keeps the phone still.
 */
export default function HowIWork() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(p < 0.36 ? 0 : p < 0.68 ? 1 : 2));

  return (
    <section ref={ref} aria-labelledby="how-heading" className={reduce ? "px-5 py-24 sm:px-8" : "relative h-[300vh]"}>
      <div className={reduce ? "" : "sticky top-0 flex h-[100svh] items-center overflow-hidden px-5 sm:px-8"}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[80vh] w-[80vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_18%,transparent),transparent)] md:left-[70%]"
        />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-4 md:grid-cols-2 md:gap-10">
          <div className="order-2 md:order-1">
            <p className="text-base font-semibold text-accent md:text-lg">How I work</p>
            <h2
              id="how-heading"
              className="mt-2 font-display text-[clamp(2rem,min(5vw,7svh),4rem)] font-bold leading-[1] tracking-[-0.035em] text-ink"
            >
              From the schema to the screen.
            </h2>
            <ol className="mt-6 space-y-2 md:mt-8 md:space-y-3">
              {steps.map((s, i) => {
                const on = reduce || i === active;
                return (
                  <li key={s.label}>
                    <motion.div
                      animate={{ opacity: on ? 1 : 0.35, x: on || reduce ? 0 : -6 }}
                      transition={{ type: "spring", bounce: 0, duration: 0.5 }}
                      className={`rounded-2xl border p-4 md:p-5 ${on ? "card" : "border-transparent"}`}
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="font-display text-[13px] font-semibold tabular-nums text-accent">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="text-[19px] font-semibold tracking-[-0.02em] text-ink md:text-[22px]">{s.title}</span>
                      </div>
                      <p className={`mt-1 pl-8 text-[15px] leading-relaxed text-muted ${on ? "" : "hidden md:block"}`}>{s.body}</p>
                    </motion.div>
                  </li>
                );
              })}
            </ol>
          </div>
          <div aria-hidden="true" className="relative order-1 h-[38svh] md:order-2 md:h-[78svh]">
            <WebGLBoundary>
              <PhoneScene mode="steps" progress={scrollYProgress} />
            </WebGLBoundary>
            <div className="absolute inset-x-0 bottom-2 flex justify-center gap-2">
              {steps.map((s, i) => (
                <span
                  key={s.label}
                  className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors ${
                    i === active ? "bg-ink text-paper" : "bg-surface text-muted"
                  }`}
                >
                  {s.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
