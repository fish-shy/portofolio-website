import MotionWrapper from "./MotionWrapper";
import SectionIntro from "./SectionIntro";
import SkillGlobe from "./SkillGlobe";
import Tilt from "./Tilt";

type SkillGroup = {
  title: string;
  blurb: string;
  /** What I reach for first; shown as filled chips. */
  core: string[];
  /** Used on projects, but not the default pick. */
  rest: string[];
};

const skillGroups: SkillGroup[] = [
  {
    title: "Frontend",
    blurb: "Responsive interfaces built to stay fast.",
    core: ["React / Next.js", "TypeScript", "Tailwind CSS"],
    rest: ["JavaScript", "Nuxt.js", "Vue.js", "Redux", "HTML / CSS", "State management", "Responsive design"],
  },
  {
    title: "Backend & data",
    blurb: "APIs and data models that hold up in production.",
    core: ["Node.js", "Express.js", "PostgreSQL"],
    rest: ["Prisma", "MongoDB", "REST APIs", "Firebase", "Python", "Java"],
  },
  {
    title: "Mobile",
    blurb: "Cross-platform apps for client work.",
    core: ["Flutter", "Dart"],
    rest: ["GetX"],
  },
  {
    title: "Cloud & delivery",
    blurb: "Deploying and keeping things running.",
    core: ["GCP", "AWS", "CI/CD"],
    rest: ["Git / GitHub", "Vercel", "Supabase"],
  },
];

export default function Skills() {
  const core = skillGroups.flatMap((g) => g.core);
  const rest = skillGroups.flatMap((g) => g.rest);
  return (
    <section id="skills" aria-labelledby="skills-heading" className="overflow-hidden px-5 sm:px-6 py-16 md:py-24 lg:py-0">
      <div className="mx-auto max-w-6xl">
        <SectionIntro
          id="skills-heading"
          eyebrow="Stack"
          lede="Drag the globe to spin it. Filled ones are what I reach for first."
        >
          The tools I work with.
        </SectionIntro>

        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <MotionWrapper>
            <div className="mx-auto max-w-[min(560px,52svh)]">
              <SkillGlobe core={core} rest={rest} />
            </div>
          </MotionWrapper>

          <ul className="grid gap-4 sm:grid-cols-2">
            {skillGroups.map((group, i) => (
              <li key={group.title}>
                <MotionWrapper delay={i * 0.07} className="h-full">
                  <Tilt className="h-full" max={8}>
                    <div className="card spotlight h-full rounded-[24px] p-6">
                      <p className="font-display text-[13px] font-semibold tabular-nums text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </p>
                      <h3 className="mt-1 text-[21px] font-semibold tracking-[-0.02em] text-ink">{group.title}</h3>
                      <p className="mt-1 text-[15px] leading-snug text-muted">{group.blurb}</p>
                      <p className="mt-4 text-[14px] leading-relaxed text-ink">
                        <span className="font-semibold">{group.core.join(", ")}</span>
                        {group.rest.length > 0 && <span className="text-muted">, {group.rest.join(", ")}</span>}
                      </p>
                    </div>
                  </Tilt>
                </MotionWrapper>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
