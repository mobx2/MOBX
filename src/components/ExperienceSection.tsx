import { Separator } from "@/components/ui/separator";
import { CERTIFICATES, EDUCATION, EXPERIENCES } from "@/data/portfolio";

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="flex min-w-0 flex-col gap-10 lg:col-span-7">
          <div className="flex flex-col gap-6">
            <h2 className="font-serif text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.08] tracking-[-0.02em] text-foreground">
              Experience
            </h2>

            <div className="flex flex-col gap-8">
              {EXPERIENCES.map((experience) => (
                <article
                  key={`${experience.company}-${experience.role}`}
                  className="flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-sans text-xl font-medium text-foreground">
                      {experience.role} — {experience.company}
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground md:text-[13px]">
                      {experience.period}
                    </span>
                  </div>

                  <ul className="flex max-w-[65ch] flex-col gap-3 text-base leading-[1.65] text-secondary-foreground">
                    {experience.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-start gap-3">
                        <span
                          className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>

          <Separator />

          <div className="flex flex-col gap-6">
            <h2 className="font-serif text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.08] tracking-[-0.02em] text-foreground">
              Education
            </h2>

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="font-sans text-xl font-medium text-foreground">
                  {EDUCATION.institution}
                </h3>
                <p className="text-base text-secondary-foreground">
                  {EDUCATION.degree}
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-muted-foreground md:text-[13px]">
                {EDUCATION.period}
              </span>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
          <h2 className="font-serif text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.08] tracking-[-0.02em] text-foreground">
            Certificates
          </h2>

          <div className="flex flex-col">
            <Separator />
            {CERTIFICATES.map((certificate) => (
              <div key={certificate.title} className="flex flex-col">
                <div className="flex flex-col gap-1 py-4">
                  <h3 className="font-sans text-base font-medium text-foreground">
                    {certificate.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {certificate.issuer}
                  </p>
                </div>
                <Separator />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
