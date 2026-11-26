import { DarkroomPortrait } from "@/components/DarkroomPortrait";
import { CERTIFICATES, EDUCATION, EXPERIENCES } from "@/data/portfolio";

export function ExperienceSection() {
  return (
    <section
      id="about"
      className="mx-auto max-w-[1380px] px-5 py-20 sm:px-10 md:py-28"
    >
      {/* Section Eyebrow */}
      <div className="mb-10 flex items-center gap-4">
        <span className="h-px w-8 bg-foreground/60" aria-hidden="true" />
        <h2 className="font-mono text-xs font-medium tracking-[0.18em] text-foreground uppercase">
          About
        </h2>
      </div>

      {/* Massive Staggered Editorial Intro ("HI, I'M IBRAHEEM.") */}
      <div className="mb-14 flex flex-col gap-1 sm:mb-20">
        <span className="block text-left text-[clamp(2.8rem,9.2vw,8.6rem)] leading-[0.88] font-light tracking-[-0.035em] text-foreground uppercase">
          HI, I&apos;M
        </span>
        <span className="block text-right text-[clamp(2.8rem,9.2vw,8.6rem)] leading-[0.88] font-light tracking-[-0.035em] text-foreground uppercase">
          IBRAHEEM.
        </span>
      </div>

      {/* Main Split: Darkroom Portrait Left + Experience / Education / Certificates Right */}
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start lg:gap-16">
        <div className="flex justify-center lg:col-span-5 lg:sticky lg:top-24 lg:justify-start">
          <DarkroomPortrait />
        </div>

        <div className="flex min-w-0 flex-col gap-14 lg:col-span-7">
          {/* Experience */}
          <div className="flex flex-col gap-6 border-t border-border pt-6">
            <span className="font-mono text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
              01 · Experience
            </span>

            {EXPERIENCES.map((exp) => (
              <article key={`${exp.company}-${exp.role}`} className="flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-2xl font-normal tracking-tight text-foreground">
                    {exp.role} — {exp.company}
                  </h3>
                  <span className="font-mono text-xs tracking-[0.08em] text-muted-foreground tabular-nums">
                    {exp.period}
                  </span>
                </div>

                <ul className="flex flex-col gap-3 text-[15px] leading-[1.7] text-secondary-foreground">
                  {exp.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-3">
                      <span
                        className="mt-2.5 size-1.5 shrink-0 rounded-full bg-foreground/70"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          {/* Education */}
          <div className="flex flex-col gap-4 border-t border-border pt-6">
            <span className="font-mono text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
              02 · Education
            </span>

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-col gap-1">
                <h3 className="text-2xl font-normal tracking-tight text-foreground">
                  {EDUCATION.institution}
                </h3>
                <p className="text-[15px] text-secondary-foreground">
                  {EDUCATION.degree}
                </p>
              </div>
              <span className="font-mono text-xs tracking-[0.08em] text-muted-foreground tabular-nums">
                {EDUCATION.period}
              </span>
            </div>
          </div>

          {/* Certificates */}
          <div className="flex flex-col gap-4 border-t border-border pt-6">
            <span className="font-mono text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
              03 · Certificates
            </span>

            <div className="flex flex-col divide-y divide-border">
              {CERTIFICATES.map((cert) => (
                <div
                  key={cert.title}
                  className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-4"
                >
                  <h3 className="text-[15px] font-medium text-foreground">
                    {cert.title}
                  </h3>
                  <span className="font-mono text-xs text-muted-foreground">
                    {cert.issuer}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
