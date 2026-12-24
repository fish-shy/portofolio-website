"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import SectionIntro from "./SectionIntro";

// Mirrors the CV (public/cv/Hafiz_Nazwa_Nugraha_CV.pdf): same entries and dates, shown as one timeline.
const work = [
  {
    org: "PT. Ruang Algo Multimatics",
    role: "Freelance Software Engineer",
    place: "Banjarbaru, South Kalimantan",
    period: "Dec 2024 to Apr 2026",
    points: [
      "Developed and maintained client and corporate websites with Nuxt.js and WordPress.",
      "Developed and maintained corporate mobile applications.",
      "Worked with the UI/UX team to turn designs into interactive, responsive interfaces.",
      "Ran QA testing, debugging, and performance work to keep the apps stable and fast.",
    ],
  },
  {
    org: "Freelance Mobile Developer",
    role: "Freelance Flutter Developer",
    place: "Banjarbaru, South Kalimantan",
    period: "Oct 2025 to Dec 2025",
    points: [
      "Built mobile applications in Flutter to each client's requirements.",
      "Designed the UI/UX, database structures, and app workflows around user needs.",
      "Tested and refined the apps based on user evaluation results.",
    ],
  },
];

const achievements = [
  {
    title: "1st Place, Kavinya Digital Innovation Competition",
    date: "Jun 2026",
    detail:
      "Backend developer: designed the server-side architecture, integrated sentiment analysis, and handled deployment.",
  },
  {
    title: "Qualified Finalist, 3rd International Student Competition (ISC)",
    date: "Aug 2026",
    detail:
      "Team leader. Qualified for the international finals with a predictive model using K-Means clustering and Apriori association rules, aimed at irrigation resilience and food security.",
  },
  {
    title: "Finalist Top 80, DIGDAYA Hackathon 2026",
    date: "Jun 2025",
    detail:
      "Team leader and backend developer. Led a cross-functional team building CreativeChain, covering project management and the core server-side architecture.",
  },
  {
    title: "2nd Place, Permikomnas Hackathon",
    date: "Jun 2025",
    detail:
      "Backend developer. Built the server-side architecture with Next.js and Prisma, with AI features through OpenRouter.",
  },
];

const training = [
  {
    title: "Data Scientist Cohort, Coding Camp powered by DBS Foundation",
    date: "Feb 2026 to Jul 2026",
    detail:
      "Intensive data science program covering statistical analysis, predictive modeling, and machine learning, using Python (Pandas, NumPy, scikit-learn) for EDA and visualization.",
  },
];

type Entry = { kind: "Work" | "Achievement" | "Training"; title: string; sub?: string; when: string; place?: string; body: string[]; sort: number };

// One timeline, newest first. The sort key is the entry's latest month as YYYYMM.
const entries: Entry[] = [
  ...work.map((w) => ({ kind: "Work" as const, title: w.org, sub: w.role, when: w.period, place: w.place, body: w.points, sort: 0 })),
  ...achievements.map((a) => ({ kind: "Achievement" as const, title: a.title, when: a.date, body: [a.detail], sort: 0 })),
  ...training.map((t) => ({ kind: "Training" as const, title: t.title, when: t.date, body: [t.detail], sort: 0 })),
].map((e) => ({ ...e, sort: latest(e.when) }));
entries.sort((x, y) => y.sort - x.sort);

function latest(when: string) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const found = [...when.matchAll(/([A-Z][a-z]{2}) (\d{4})/g)].map((m) => Number(m[2]) * 100 + months.indexOf(m[1]) + 1);
  return Math.max(...found);
}

const tone: Record<Entry["kind"], string> = {
  Work: "bg-accent text-on-accent",
  Achievement: "bg-ink text-paper",
  Training: "border border-line text-ink",
};

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="px-5 sm:px-6 py-24 md:py-36">
      <div className="mx-auto max-w-5xl">
        <SectionIntro
          id="experience-heading"
          eyebrow="Experience"
          lede={
            <>
              Work, competitions, and training, as on my CV.{" "}
              <a
                href="/cv/Hafiz_Nazwa_Nugraha_CV.pdf"
                download
                className="press inline-flex items-center font-medium text-accent hover:underline underline-offset-4"
              >
                Download the CV (PDF)
                <span aria-hidden="true" className="ml-1">
                  &rsaquo;
                </span>
              </a>
            </>
          }
        >
          Where I&apos;ve put the work in.
        </SectionIntro>

        <Timeline />
      </div>
    </section>
  );
}

/** The spine draws itself as the visitor scrolls, and each entry flips up into place in 3D. */
function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative">
      <div aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-px bg-line md:left-1/2" />
      <motion.div
        aria-hidden="true"
        style={{ scaleY: reduce ? 1 : scaleY }}
        className="absolute bottom-0 left-[11px] top-0 w-[2px] -translate-x-[0.5px] origin-top bg-accent md:left-1/2"
      />
      {entries.map((e, i) => {
        const right = i % 2 === 1;
        return (
          <li key={e.title} className="relative grid pb-10 pl-10 md:grid-cols-2 md:gap-16 md:pl-0 md:pb-14">
            <motion.span
              aria-hidden="true"
              initial={{ scale: reduce ? 1 : 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, margin: "-30% 0px" }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="absolute left-[4px] top-7 h-4 w-4 rounded-full border-[3px] border-paper bg-accent shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_25%,transparent)] md:left-1/2 md:-ml-2"
            />
            <div className={right ? "md:col-start-2" : "md:col-start-1 md:text-right"} style={{ perspective: 1000 }}>
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, rotateX: -35, rotateY: right ? -18 : 18, y: 60 }}
                whileInView={{ opacity: 1, rotateX: 0, rotateY: 0, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={reduce ? { duration: 0.2 } : { type: "spring", bounce: 0, duration: 1 }}
                style={{ transformOrigin: right ? "left center" : "right center" }}
              >
                <div className="card spotlight rounded-[24px] p-6 text-left md:p-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${tone[e.kind]}`}>{e.kind}</span>
                    <span className="text-[14px] text-muted">{e.when}</span>
                  </div>
                  <h3 className="mt-3 text-[20px] font-semibold leading-snug tracking-[-0.02em] text-ink md:text-[22px]">{e.title}</h3>
                  {(e.sub || e.place) && (
                    <p className="mt-0.5 text-[15px] text-muted">{[e.sub, e.place].filter(Boolean).join(" · ")}</p>
                  )}
                  {e.body.length > 1 ? (
                    <ul className="mt-3 space-y-1.5 text-[15px] leading-relaxed text-muted">
                      {e.body.map((p) => (
                        <li key={p} className="flex gap-2.5">
                          <span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-[15px] leading-relaxed text-muted">{e.body[0]}</p>
                  )}
                </div>
              </motion.div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
