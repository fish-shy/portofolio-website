"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { siteConfig } from "../lib/site";

const links = [
  { label: "GitHub", href: siteConfig.socials.github },
  { label: "LinkedIn", href: siteConfig.socials.linkedin },
  { label: "Email", href: `mailto:${siteConfig.email}` },
];

/** The page ends on the wordmark rising up from the bottom edge as the footer scrolls in. */
export default function Footer() {
  const currentYear = new Date().getFullYear();
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? "0%" : "60%", "0%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [reduce ? 1 : 0, 1]);

  return (
    <footer ref={ref} className="overflow-hidden bg-tile px-5 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 pt-10 text-[12px] md:flex-row md:items-center md:justify-between">
        <p className="text-muted">
          © {currentYear} {siteConfig.name}. Built with Next.js.
        </p>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {links.map((link) => {
            const external = link.href.startsWith("http");
            return (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "me noopener noreferrer" : undefined}
                  className="inline-flex min-h-11 items-center text-muted hover:text-ink transition-colors"
                >
                  {link.label}
                  {external && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              </li>
            );
          })}
          <li>
            <a href="#home" className="inline-flex min-h-11 items-center text-muted hover:text-ink transition-colors">
              Back to top
            </a>
          </li>
        </ul>
      </div>
      <motion.p
        aria-hidden="true"
        style={{ y, opacity }}
        className="mx-auto max-w-6xl select-none pb-2 text-center font-display text-[clamp(4rem,18vw,14rem)] font-bold leading-[0.8] tracking-[-0.06em] text-ink"
      >
        Hafiz<span className="text-accent">.</span>
      </motion.p>
    </footer>
  );
}
