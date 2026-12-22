"use client";

import { useState, type FormEvent } from "react";
import MotionWrapper from "./MotionWrapper";
import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import SplitTitle from "./SplitTitle";
import Magnetic from "./Magnetic";
import Tilt from "./Tilt";

const Orb3D = dynamic(() => import("./Orb3D"), { ssr: false, loading: () => null });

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

const fieldClass =
  "w-full min-h-12 rounded-xl border border-field-line bg-surface px-4 py-3 text-[17px] text-ink placeholder:text-muted transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2";

const channels = [
  { label: "Phone", value: siteConfig.phone, href: `tel:${siteConfig.phone.replace(/-/g, "")}` },
  { label: "GitHub", value: "fish-shy", href: siteConfig.socials.github },
  { label: "LinkedIn", value: "hafiz-nazwa-nugraha", href: siteConfig.socials.linkedin },
];

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // There is no backend: the form drafts an email in the visitor's own mail app.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const subject = encodeURIComponent(formData.subject);
    const body = encodeURIComponent(
      `Hi Hafiz,\n\n${formData.message}\n\n${formData.name} (${formData.email})`
    );
    window.location.href = `mailto:${siteConfig.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  const field = (id: "name" | "email" | "subject", label: string, type: string, placeholder: string, autoComplete?: string) => (
    <div>
      <label htmlFor={id} className="mb-2 block text-[15px] font-medium text-ink">
        {label}
      </label>
      <input
        type={type}
        id={id}
        name={id}
        autoComplete={autoComplete}
        value={formData[id]}
        onChange={handleChange}
        required
        className={fieldClass}
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <section id="contact" aria-labelledby="contact-heading" className="relative overflow-hidden px-5 sm:px-6 pb-24 md:pb-36">
      {/* Closing slide: a glass knot turns behind the last line of the page. */}
      <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col items-center justify-center text-center">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <WebGLBoundary>
            <Orb3D />
          </WebGLBoundary>
        </div>
        <p className="relative text-base font-semibold text-accent md:text-lg">Contact</p>
        <h2
          id="contact-heading"
          className="relative mt-3 font-display text-[clamp(3rem,11vw,9rem)] font-bold leading-[0.95] tracking-[-0.045em] text-balance text-ink"
        >
          <SplitTitle text="Let's build something." />
        </h2>
        <MotionWrapper delay={0.2} className="relative mt-6 max-w-2xl">
          <p className="text-lg font-medium leading-relaxed text-ink md:text-xl">
            Email is the fastest way to reach me. Tell me what you&apos;re building and when you need it.
          </p>
        </MotionWrapper>
        <MotionWrapper delay={0.3} className="relative mt-10">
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

        <MotionWrapper className="mx-auto mt-14 max-w-3xl">
          <div className="card spotlight rounded-[28px] p-6 sm:p-10">
            <h3 className="text-[24px] font-semibold tracking-[-0.02em] text-ink">Or write it here.</h3>
            <p className="mt-1 text-[15px] text-muted">
              This opens a draft in your own email app. Nothing is stored on this site.
            </p>
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                {field("name", "Name", "text", "Your name", "name")}
                {field("email", "Email", "email", "email@example.com", "email")}
              </div>
              {field("subject", "Subject", "text", "What the project is")}
              <div>
                <label htmlFor="message" className="mb-2 block text-[15px] font-medium text-ink">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className={`${fieldClass} resize-y`}
                  placeholder="Scope, timeline, and anything I should know"
                />
              </div>
              <button
                type="submit"
                className="press inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-[17px] font-medium text-paper hover:opacity-90"
              >
                Draft this email
              </button>
              <p role="status" className="min-h-[1.25rem] text-[15px] text-ink">
                {submitted &&
                  `Your email app should now have a draft ready to send. If nothing opened, write to ${siteConfig.email} directly.`}
              </p>
            </form>
          </div>
        </MotionWrapper>
      </div>
    </section>
  );
}
