"use client";

import MotionWrapper from "./MotionWrapper";
import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import SplitTitle from "./SplitTitle";
import Magnetic from "./Magnetic";
import Tilt from "./Tilt";

const PhoneScene = dynamic(() => import("./Device3D").then((m) => m.PhoneScene), { ssr: false, loading: () => null });

class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
import { siteConfig } from "../lib/site";

const channels = [
  { label: "Phone", value: siteConfig.phone, href: `tel:${siteConfig.phone.replace(/-/g, "")}` },
  { label: "GitHub", value: "fish-shy", href: siteConfig.socials.github },
  { label: "LinkedIn", value: "hafiz-nazwa-nugraha", href: siteConfig.socials.linkedin },
];

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="relative overflow-hidden px-5 sm:px-6 pb-16 md:pb-20">
      {/* Closing slide: the last line of the page beside a phone where a client conversation plays out. */}
      <div className="relative mx-auto grid max-w-7xl items-center gap-6 py-12 md:py-16 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
        <div className="relative z-10 text-center lg:text-left">
          <p className="text-base font-semibold text-accent md:text-lg">Contact</p>
          <h2
            id="contact-heading"
            className="mt-3 font-display text-[clamp(3rem,8.5vw,7.5rem)] font-bold leading-[0.95] tracking-[-0.045em] text-balance text-ink"
          >
            <SplitTitle text="Let's build something." />
          </h2>
          <MotionWrapper delay={0.2} className="mt-6 max-w-xl lg:mx-0 mx-auto">
            <p className="text-lg leading-relaxed text-muted md:text-xl">
              Email is the fastest way to reach me. Tell me what you&apos;re building and when you need it.
            </p>
          </MotionWrapper>
          <MotionWrapper delay={0.3} className="mt-9">
            <Magnetic strength={0.35}>
              <a
                href={`mailto:${siteConfig.email}`}
                className="press inline-flex min-h-16 max-w-full items-center rounded-full bg-accent px-9 text-[18px] font-semibold text-on-accent shadow-[0_20px_50px_-20px_var(--accent)] hover:opacity-90 [overflow-wrap:anywhere]"
              >
                {siteConfig.email}
              </a>
            </Magnetic>
          </MotionWrapper>
        </div>
        <div aria-hidden="true" className="relative h-[44vh] min-h-[320px] lg:h-[64vh]">
          <div className="pointer-events-none absolute inset-[10%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_25%,transparent),transparent)]" />
          <WebGLBoundary>
            <PhoneScene />
          </WebGLBoundary>
        </div>
      </div>

      <div className="mx-auto max-w-5xl">
        <ul className="mx-auto grid w-full max-w-3xl gap-3 sm:grid-cols-3">
          {channels.map((channel, i) => {
            const external = channel.href.startsWith("http");
            return (
              <li key={channel.label}>
                <MotionWrapper delay={i * 0.06}>
                  <Tilt max={12}>
                    <a
                      href={channel.href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "me noopener noreferrer" : undefined}
                      className="card spotlight press flex min-h-20 flex-col justify-center rounded-2xl px-5 py-4 text-center"
                    >
                      <span className="text-[13px] text-muted">{channel.label}</span>
                      <span className="text-[17px] font-medium text-ink">{channel.value}</span>
                      {external && <span className="sr-only"> (opens in a new tab)</span>}
                    </a>
                  </Tilt>
                </MotionWrapper>
              </li>
            );
          })}
        </ul>

      </div>
    </section>
  );
}
