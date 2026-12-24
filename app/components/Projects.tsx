"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import SectionIntro from "./SectionIntro";

type Project = {
  title: string;
  context?: string;
  description: string;
  technologies: string[];
  /** Public URL, or null when the work cannot be linked. */
  link: string | null;
  isPrivate: boolean;
};

type Screenshot = { src: string; width: number; height: number; alt: string };

type ShowcaseProject = Project & { shot: Screenshot };

type SmallProject = Project & {
  logo: string;
  /** The logo fills its frame edge to edge instead of sitting on white. */
  logoBleed?: boolean;
};

// Three levels, because the projects carry different weight: CreativeChain
// gets the whole width, projects with a real screenshot get a row each, and
// the ones with only a logo share a compact list.
const flagship: ShowcaseProject = {
  title: "CreativeChain",
  context: "Finalist Top 80, DIGDAYA Hackathon 2026",
  description:
    "A marketplace where Indonesian artists mint, buy, and sell their work on-chain. Authenticity is checked with AI, and artwork is stored permanently on Arweave.",
  shot: {
    src: "/assets/images/creativechain-marketplace.webp",
    width: 2880,
    height: 1800,
    alt: "The CreativeChain marketplace: a grid of artworks, each with its title, creator, price in rupiah and SOL, and a verified-ownership mark.",
  },
  technologies: ["Solana", "Arweave", "Web3", "NFT"],
  link: "https://creativechain.id",
  isPrivate: false,
};

const featured: ShowcaseProject[] = [
  {
    title: "Village Budget Monitoring System",
    context: "Permikomnas Hackathon 2025, 2nd place",
    description:
      "A system for monitoring village budgets, built during the hackathon. OpenRouter handles the AI features and Prisma handles data management.",
    shot: {
      src: "/assets/images/sipandai.png",
      width: 2559,
      height: 1310,
      alt: "Home page of the village budget monitoring system, with a village search box above the 2025 national totals.",
    },
    technologies: ["Next.js", "Prisma", "OpenRouter", "Tailwind CSS"],
    link: "https://sipandai-sage.vercel.app",
    isPrivate: true,
  },
  {
    title: "CLINICALgo",
    description:
      "A web-based clinic management system covering patient administration, electronic medical records, pharmacy inventory, and billing.",
    shot: {
      src: "/assets/images/clinicalgo.png",
      width: 2540,
      height: 1306,
      alt: "CLINICALgo landing page, showing the clinic dashboard on a laptop and the patient app on a phone.",
    },
    technologies: ["Web application", "QA testing", "Clinic management"],
    link: null,
    isPrivate: true,
  },
  {
    title: "SmartCal",
    context: "Capstone, Coding Camp 2026 by DBS Foundation",
    description:
      "A web app that scans a photo of food, recognizes the dish with a computer-vision model, estimates its calories, and tracks daily intake. My role was data scientist: data wrangling, EDA, and the Streamlit dashboard.",
    shot: {
      src: "/assets/images/smartcal.png",
      width: 2550,
      height: 1432,
      alt: "SmartCal home page with the headline Track Calories Smarter over a photo of food.",
    },
    technologies: ["TensorFlow", "Computer vision", "Streamlit", "React", "Express", "Tailwind CSS"],
    link: null,
    isPrivate: false,
  },
];

const more: SmallProject[] = [
  {
    title: "E-learning mobile app",
    description:
      "A cross-platform app for digital education that connects students, teachers, and admins. Built with Flutter and Express.js.",
    logo: "/assets/images/learnfy.png",
    technologies: ["Flutter", "GetX", "Express.js", "Google Cloud", "Supabase"],
    link: null,
    isPrivate: false,
  },
  {
    title: "Ankrah Studios website v3.0",
    description:
      "End-to-end build of the Ankrah Studios website: interfaces designed in Figma, then implemented in WordPress.",
    logo: "/assets/images/ankrah.png",
    logoBleed: true,
    technologies: ["WordPress", "Figma", "CSS"],
    link: null,
    isPrivate: false,
  },
  {
    title: "DEW company profile",
    description:
      "Company profile site for PT Daya Energi Warukin, a coal exporter. I designed the high-fidelity UI and implemented it in WordPress.",
    logo: "/assets/images/dew.png",
    technologies: ["WordPress", "Figma"],
    link: null,
    isPrivate: false,
  },
];

function noLinkNote(project: Project) {
  return project.isPrivate ? "Private project, no public link" : "Private project, no public link";
}

/** Each project gets its own colour world, taken from its own product, like a keynote slide. */
type World = { bg: string; ink: string; muted: string; accent: string; line: string; dark: boolean };

const worlds: Record<string, World> = {
  CreativeChain: { bg: "#050812", ink: "#f4f7ff", muted: "#a9b3cc", accent: "#24d1ff", line: "rgba(255,255,255,0.16)", dark: true },
  "Village Budget Monitoring System": { bg: "#f3efe4", ink: "#1f2a22", muted: "#5b6358", accent: "#2f7d4f", line: "rgba(31,42,34,0.16)", dark: false },
  CLINICALgo: { bg: "#e6f3f8", ink: "#0b2a3a", muted: "#4a6472", accent: "#0a7fa3", line: "rgba(11,42,58,0.16)", dark: false },
  SmartCal: { bg: "#1c1209", ink: "#fff4e8", muted: "#d3bfa8", accent: "#ff8a3d", line: "rgba(255,244,232,0.16)", dark: true },
  "E-learning mobile app": { bg: "#fff8e6", ink: "#2a2109", muted: "#6b5d3a", accent: "#e0a100", line: "rgba(42,33,9,0.16)", dark: false },
  "Ankrah Studios website v3.0": { bg: "#0b1a3d", ink: "#f2f6ff", muted: "#a9b8d9", accent: "#4d8dff", line: "rgba(255,255,255,0.16)", dark: true },
  "DEW company profile": { bg: "#f2f5e8", ink: "#1f2a12", muted: "#5c6648", accent: "#6e9a1c", line: "rgba(31,42,18,0.16)", dark: false },
};

type DeckProject = ShowcaseProject | SmallProject;
const slides: DeckProject[] = [flagship, ...featured, ...more];

function SlideLink({ project, world }: { project: Project; world: World }) {
  if (project.link) {
    return (
      <a
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        style={{ background: world.accent, color: world.dark ? world.bg : "#ffffff" }}
        className="press inline-flex min-h-11 items-center rounded-full px-5 text-[15px] font-semibold hover:opacity-90"
      >
        Visit {project.title}
        <span aria-hidden="true" className="ml-1.5">
          &#8599;
        </span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <p style={{ color: world.muted }} className="inline-flex min-h-11 items-center text-[14px]">
      {noLinkNote(project)}
    </p>
  );
}

function Slide({
  project,
  index,
  total,
  progress,
}: {
  project: DeckProject;
  index: number;
  total: number;
  progress?: MotionValue<number>;
}) {
  const w = worlds[project.title];
  // While a slide travels across the screen its screenshot turns in 3D and settles flat in the middle.
  const step = 0.9 / Math.max(total - 1, 1);
  const c = 0.05 + step * index;
  const fallback = useMotionValue(c);
  const p = progress ?? fallback;
  const rotY = useTransform(p, [c - step, c, c + step], [-28, 0, 22]);
  const rotX = useTransform(p, [c - step, c, c + step], [8, 0, -6]);
  const shotScale = useTransform(p, [c - step, c, c + step], [0.82, 1, 0.86]);
  const textX = useTransform(p, [c - step, c, c + step], [120, 0, -80]);
  return (
    <article
      aria-labelledby={`slide-${index}`}
      style={{ background: w.bg, color: w.ink }}
      className="relative flex h-[100svh] w-screen shrink-0 items-center overflow-hidden"
    >
      {/* A soft pool of the project's own accent light behind the screenshot. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[20vw] top-1/2 h-[90vh] w-[90vh] -translate-y-1/2 rounded-full opacity-40"
        style={{ background: `radial-gradient(closest-side, ${w.accent}, transparent)` }}
      />
      <div className="relative mx-auto grid w-full max-w-7xl gap-5 px-5 pt-16 pb-14 sm:px-8 md:grid-cols-12 md:items-center md:gap-8 md:pt-0 md:pb-0 lg:gap-12">
        <motion.div style={{ x: textX }} className="md:col-span-5">
          <p style={{ color: w.muted }} className="text-[13px] font-semibold tabular-nums">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </p>
          {project.context && (
            <p style={{ color: w.accent }} className="mt-3 text-[14px] font-semibold md:text-[15px]">
              {project.context}
            </p>
          )}
          <h3
            id={`slide-${index}`}
            className="mt-2 font-display text-[clamp(2rem,min(5vw,7svh),4.5rem)] font-bold leading-[0.98] tracking-[-0.035em] text-balance"
          >
            {project.title}
            <span style={{ color: w.accent }}>.</span>
          </h3>
          <p style={{ color: w.muted }} className="mt-4 max-w-xl text-[15px] leading-relaxed md:mt-5 lg:text-[17px]">
            {project.description}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.technologies.map((t) => (
              <li key={t} style={{ borderColor: w.line, color: w.ink }} className="rounded-full border px-3 py-1 text-[12px] md:text-[13px]">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-5">
            <SlideLink project={project} world={w} />
          </div>
        </motion.div>
        <div className="md:col-span-7" style={{ perspective: 1400 }}>
          <motion.div
            style={{ rotateY: rotY, rotateX: rotX, scale: shotScale, borderColor: w.line, boxShadow: w.dark ? "0 40px 80px -40px rgba(0,0,0,0.8)" : "0 40px 80px -40px rgba(0,0,0,0.35)" }}
            className="overflow-hidden rounded-[16px] border md:rounded-[24px]"
          >
            {"shot" in project ? (
              <Image
                src={project.shot.src}
                alt={project.shot.alt}
                width={project.shot.width}
                height={project.shot.height}
                sizes="(max-width: 1024px) 100vw, 48rem"
                className="h-auto max-h-[30svh] w-full object-cover object-top md:max-h-[62svh]"
              />
            ) : (
              // Projects without a screenshot show their logo on a large tile.
              <div className="relative flex aspect-[16/10] max-h-[30svh] w-full items-center justify-center bg-white md:max-h-[62svh]">
                <Image
                  src={project.logo}
                  alt={`${project.title} logo`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 48rem"
                  className={project.logoBleed ? "object-cover" : "object-contain p-[12%]"}
                />
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </article>
  );
}

/**
 * The project deck: pinned for one screen per project, and as the visitor scrolls each
 * project slides in from the side in its own colours. A segmented bar along the bottom
 * shows which slide is on screen and jumps to any of them. Reduced motion stacks the
 * slides down the page instead.
 */
function ProjectDeck() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const total = slides.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], ["0vw", `-${(total - 1) * 100}vw`]);

  if (reduce) {
    return (
      <div>
        {slides.map((p, i) => (
          <Slide key={p.title} project={p} index={i} total={total} />
        ))}
      </div>
    );
  }

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + span * (0.05 + (0.9 * i) / (total - 1)), behavior: "smooth" });
  };

  return (
    <div ref={ref} style={{ height: `${total * 100 + 40}vh` }} className="relative">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div style={{ x }} className="flex h-full w-max">
          {slides.map((p, i) => (
            <Slide key={p.title} project={p} index={i} total={total} progress={scrollYProgress} />
          ))}
        </motion.div>
        <nav aria-label="Projects" className="absolute inset-x-0 bottom-5 z-10 mx-auto flex max-w-7xl gap-2 px-5 mix-blend-difference sm:px-8">
          {slides.map((p, i) => (
            <Segment key={p.title} index={i} total={total} progress={scrollYProgress} label={p.title} onClick={() => jump(i)} />
          ))}
        </nav>
      </div>
    </div>
  );
}

function Segment({
  index,
  total,
  progress,
  label,
  onClick,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  label: string;
  onClick: () => void;
}) {
  // Each segment fills while its slide is the one on screen.
  const step = 0.9 / (total - 1);
  const center = 0.05 + step * index;
  const fill = useTransform(progress, [center - step / 2, center + step / 2], [0, 1]);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Go to ${label}`}
      className="group flex h-8 flex-1 items-end"
    >
      <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-white/30">
        <motion.span style={{ scaleX: fill }} className="absolute inset-0 origin-left rounded-full bg-white" />
      </span>
    </button>
  );
}

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="pt-24 md:pt-36">
      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <SectionIntro
          id="projects-heading"
          eyebrow="Work"
          align="left"
          lede="Seven projects across web, mobile, and data. Keep scrolling and each one slides in."
        >
          Things I&apos;ve built.
        </SectionIntro>
      </div>

      <ProjectDeck />

      <div className="mx-auto max-w-5xl px-5 sm:px-6">
      </div>
    </section>
  );
}
