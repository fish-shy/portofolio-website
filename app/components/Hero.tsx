"use client";

import dynamic from "next/dynamic";
import { Component, useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { siteConfig } from "../lib/site";
import Magnetic from "./Magnetic";

class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  // Without WebGL the glow stays and the text carries the hero on its own.
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const Hero3D = dynamic(() => import("./Hero3D"), { ssr: false, loading: () => null });

/**
 * The hero is pinned for two screens and plays like the first slides of a keynote:
 * the name opens, then steps back while the glass scene grows to fill the screen,
 * and a second line takes over in the middle of the glow.
 */
export default function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const titleScale = useTransform(scrollYProgress, [0, 0.4], [1, reduce ? 1 : 0.86]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.32], [1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.4], [0, reduce ? 0 : -60]);

  const sceneScale = useTransform(scrollYProgress, [0, 0.6], [1, reduce ? 1 : 1.7]);
  const sceneY = useTransform(scrollYProgress, [0, 0.6], ["0%", reduce ? "0%" : "-28%"]);
  const sceneOpacity = useTransform(scrollYProgress, [0.75, 1], [1, 0.25]);

  const lineOpacity = useTransform(scrollYProgress, [0.38, 0.55, 0.85, 1], [0, 1, 1, 0]);
  const lineScale = useTransform(scrollYProgress, [0.38, 0.6], [reduce ? 1 : 0.9, 1]);

  const cueOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: reduce ? { duration: 0.2 } : { type: "spring" as const, bounce: 0, duration: 0.9, delay },
  });

  return (
    <section id="home" ref={ref} aria-labelledby="hero-heading" className="relative h-[240vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden px-5 sm:px-6">
        {/* The glass scene sits behind the words and grows into a backdrop. */}
        <motion.div
          aria-hidden="true"
          style={{ scale: sceneScale, y: sceneY, opacity: sceneOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-[-6vh] mx-auto h-[58vh] max-w-5xl md:h-[64vh]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_22%,transparent),transparent)]" />
          <motion.div
            className="absolute inset-0 -mx-5 sm:mx-0"
            style={{
              maskImage: "radial-gradient(closest-side, black 70%, transparent)",
              WebkitMaskImage: "radial-gradient(closest-side, black 70%, transparent)",
            }}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={reduce ? { duration: 0.3 } : { type: "spring", bounce: 0, duration: 1.4, delay: 0.25 }}
          >
            <WebGLBoundary>
              <Hero3D />
            </WebGLBoundary>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ scale: titleScale, opacity: titleOpacity, y: titleY }}
          className="relative mx-auto mt-[18vh] max-w-5xl text-center md:mt-[20vh]"
        >
          <motion.p {...rise(0)} className="text-lg md:text-xl font-semibold text-accent">
            {siteConfig.headline}
          </motion.p>
          <h1
            id="hero-heading"
            aria-label={`${siteConfig.name}.`}
            style={{ perspective: 800 }}
            className="mt-3 font-display font-bold tracking-[-0.035em] leading-[0.98] text-[clamp(3rem,10vw,7.5rem)] text-balance text-ink"
          >
            {siteConfig.name.split(" ").map((word, wi, all) => (
              <span key={wi} aria-hidden="true" className="inline-block whitespace-nowrap">
                {word.split("").map((ch, ci) => (
                  <motion.span
                    key={ci}
                    className="inline-block origin-bottom"
                    initial={{ opacity: 0, y: reduce ? 0 : "0.6em", rotateX: reduce ? 0 : -80 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={
                      reduce
                        ? { duration: 0.2 }
                        : { type: "spring", bounce: 0.25, duration: 1, delay: 0.1 + (wi * 6 + ci) * 0.035 }
                    }
                  >
                    {ch}
                  </motion.span>
                ))}
                {wi < all.length - 1 ? "\u00a0" : <span className="text-accent">.</span>}
              </span>
            ))}
          </h1>
          <motion.p
            {...rise(0.14)}
            className="mx-auto mt-6 max-w-2xl text-xl md:text-2xl leading-snug text-muted text-balance"
          >
            I build web and mobile apps end to end, from the database schema to the screen people tap.
          </motion.p>
          <motion.div {...rise(0.22)} className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Magnetic>
            <a
              href="#projects"
              className="press inline-flex min-h-12 items-center rounded-full bg-accent px-7 text-[17px] font-medium text-on-accent hover:opacity-90"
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
        </motion.div>

        {/* Second slide: one line in the middle of the glow. */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5">
          <motion.p
            style={{ opacity: lineOpacity, scale: lineScale }}
            className="max-w-4xl text-center font-display text-[clamp(2.2rem,6.5vw,5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance text-ink"
          >
            From the schema <span className="text-muted">to the screen.</span>
          </motion.p>
        </div>

        <motion.div
          aria-hidden="true"
          style={{ opacity: cueOpacity }}
          className="absolute inset-x-0 bottom-6 flex justify-center"
        >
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
