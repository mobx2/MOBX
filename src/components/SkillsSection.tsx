import { SKILL_GROUPS } from "@/data/portfolio";

const MARQUEE_ITEMS = [
  "React",
  "Next.js App Router",
  "React Native",
  "TypeScript",
  "Multi-Tenant SaaS",
  "Supabase",
  "Tailwind CSS",
  "shadcn/ui",
  "Cloudflare R2",
  "TanStack Query",
  "Expo Mobile",
] as const;

export function SkillsSection() {
  return (
    <section id="skills" className="w-full py-10 md:py-16">
      {/* Kinetic Archival Marquee Band */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden border-y border-border py-7 sm:py-10"
      >
        <div className="animate-mobx-marquee flex w-max items-center whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center text-[clamp(1.75rem,4vw,3.4rem)] font-light tracking-[-0.025em] text-foreground uppercase"
                >
                  <span className="px-6 sm:px-9">{item}</span>
                  <span className="inline-block size-2.5 rounded-full bg-foreground/75" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Editorial 3-Column Technical Skills Index */}
      <div className="mx-auto max-w-[1380px] px-5 pt-16 pb-8 sm:px-10 md:pt-24">
        <div className="mb-10 flex items-center gap-4">
          <span className="h-px w-8 bg-foreground/60" aria-hidden="true" />
          <h2 className="font-mono text-xs font-medium tracking-[0.18em] text-foreground uppercase">
            Technical Skills
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 lg:gap-14">
          {SKILL_GROUPS.map((group, idx) => (
            <div
              key={group.title}
              className="flex flex-col gap-5 border-t border-border pt-6"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-lg font-medium tracking-tight text-foreground">
                  {group.title}
                </h3>
                <span className="font-mono text-[11px] text-muted-foreground">
                  0{idx + 1}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs text-secondary-foreground transition-colors hover:border-foreground/50 hover:text-foreground"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
