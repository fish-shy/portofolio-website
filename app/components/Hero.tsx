"use client";

import dynamic from "next/dynamic";
import { Component, useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { siteConfig } from "../lib/site";
import Magnetic from "./Magnetic";

class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  // Without WebGL the text carries the hero on its own.
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const LaptopScene = dynamic(() => import("./Device3D").then((m) => m.LaptopScene), { ssr: false, loading: () => null });

const floaters = [
  { label: "Next.js", x: "14%", y: "22%", mobile: true },
  { label: "Prisma + PostgreSQL", x: "8%", y: "52%", mobile: false },
  { label: "Node.js API", x: "18%", y: "72%", mobile: true },
  { label: "Flutter", x: "80%", y: "18%", mobile: true },
  { label: "Tailwind CSS", x: "84%", y: "34%", mobile: false },
  { label: "Responsive UI", x: "88%", y: "74%", mobile: false },
];

function Floater({
  label,
  x,
  y,
  mobile,
  index,
  progress,
}: {
  label: string;
  x: string;
  y: string;
  mobile: boolean;
  index: number;
  progress: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const start = 0.5 + index * 0.03;
  const opacity = useTransform(progress, [start, start + 0.12], [0, 1]);
  const scale = useTransform(progress, [start, start + 0.12], [reduce ? 1 : 0.6, 1]);
  const drift = useTransform(progress, [0.5, 1], [reduce ? 0 : 30, reduce ? 0 : -30 * (index % 2 ? 1 : -1)]);
  return (
    <motion.span
      aria-hidden="true"
      style={{ left: x, top: y, opacity, scale, y: drift }}
      className={`pointer-events-none absolute z-10 -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-surface/90 px-4 py-2 text-[14px] font-medium text-ink shadow-[0_12px_30px_-14px_rgba(0,0,0,0.35)] backdrop-blur ${
        mobile ? "inline-flex" : "hidden md:inline-flex"
      }`}
    >
      <span className="h-2 w-2 rounded-full bg-accent" />
      {label}
    </motion.span>
  );
}

const stats = [
  { figure: "7", label: "projects shipped" },
  { figure: "4", label: "competition results" },
  { figure: "3.71", label: "GPA" },
];

/**
 * The opening slide. The name and pitch sit on the left; a laptop on the right opens its lid
 * and types out code. Scrolling pins the slide: the words slide away while the laptop turns
 * to face you, moves to the centre and grows, like the first beats of a keynote.
 */
export default function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const textX = useTransform(scrollYProgress, [0, 0.5], [0, reduce ? 0 : -80]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const captionOpacity = useTransform(scrollYProgress, [0.55, 0.75], [0, 1]);
  const captionY = useTransform(scrollYProgress, [0.55, 0.75], [reduce ? 0 : 30, 0]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 28 },
    animate: { opacity: 1, y: 0 },
    transition: reduce ? { duration: 0.2 } : { type: "spring" as const, bounce: 0, duration: 1, delay },
  });

  const [first, ...rest] = siteConfig.name.split(" ");

  return (
    <section id="home" ref={ref} aria-labelledby="hero-heading" className="relative h-[200vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* A soft grid and an accent wash give the slide depth without any heavy effects. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_70%_45%,black,transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-10%] top-[10%] h-[70vh] w-[70vh] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_28%,transparent),transparent)]"
        />

        <div className="relative z-10 mx-auto grid h-full max-w-7xl content-start px-5 pt-24 sm:px-8 lg:grid-cols-2 lg:content-center lg:pt-0">
          <motion.div style={{ x: textX, opacity: textOpacity }} className="relative z-10">
            <motion.p
              {...rise(0)}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-[13px] font-medium text-ink backdrop-blur"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#28c840] opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#28c840]" />
              </span>
              Open to work · {siteConfig.address.locality}, Indonesia
            </motion.p>

            <h1
              id="hero-heading"
              className="mt-5 font-display font-bold leading-[0.92] tracking-[-0.045em] text-ink text-[clamp(3.2rem,8.5vw,7.25rem)]"
            >
              <motion.span {...rise(0.08)} className="block">
                {first}
              </motion.span>
              <motion.span {...rise(0.16)} className="block text-muted">
                {rest.join(" ")}
                <span className="text-accent">.</span>
              </motion.span>
            </h1>

            <motion.p {...rise(0.24)} className="mt-5 max-w-lg text-lg leading-snug text-muted md:text-xl">
              {siteConfig.headline}. I build web and mobile apps end to end, from the database schema to the screen
              people tap.
            </motion.p>

            <motion.div {...rise(0.32)} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Magnetic>
                <a
                  href="#projects"
                  className="press inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-[17px] font-medium text-paper hover:opacity-90"
                >
                  See my work
                </a>
              </Magnetic>
              <a
                href={`mailto:${siteConfig.email}`}
                className="press inline-flex min-h-12 items-center text-[17px] font-medium text-accent hover:underline underline-offset-4"
              >
                Email me
                <span aria-hidden="true" className="ml-1">
                  &rsaquo;
                </span>
              </a>
            </motion.div>

            <motion.ul {...rise(0.4)} className="mt-9 hidden gap-8 sm:flex">
              {stats.map((s) => (
                <li key={s.label}>
                  <p className="font-display text-[28px] font-semibold leading-none tracking-[-0.03em] text-ink">{s.figure}</p>
                  <p className="mt-1 text-[13px] text-muted">{s.label}</p>
                </li>
              ))}
            </motion.ul>
          </motion.div>

        </div>

        {/* The laptop's canvas covers the whole slide, so it can travel to the centre without being cut off. */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduce ? 0.3 : 1.2, delay: 0.2 }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <WebGLBoundary>
            <LaptopScene progress={scrollYProgress} />
          </WebGLBoundary>
        </motion.div>

        {/* Second beat: once the laptop is centred, one line sits under it. */}
        <motion.p
          style={{ opacity: captionOpacity, y: captionY }}
          className="pointer-events-none absolute inset-x-5 bottom-[9vh] text-center font-display text-[clamp(1.6rem,3.6vw,2.75rem)] font-semibold tracking-[-0.03em] text-ink"
        >
          Web and mobile, <span className="text-muted">built end to end.</span>
        </motion.p>

        {/* Tools float in around the devices once they reach the centre, so the slide never feels empty. */}
        {floaters.map((f, i) => (
          <Floater key={f.label} {...f} index={i} progress={scrollYProgress} />
        ))}

        <motion.div aria-hidden="true" style={{ opacity: cueOpacity }} className="absolute inset-x-0 bottom-6 flex justify-center">
          <div className="flex h-10 w-6 justify-center rounded-full border-2 border-line pt-2">
            <motion.span
              className="block h-2 w-1 rounded-full bg-muted"
              animate={reduce ? undefined : { y: [0, 10, 0], opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
