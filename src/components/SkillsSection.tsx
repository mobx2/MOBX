const STUDIO_STATEMENTS = [
  "We Think Ahead",
  "We Design With Intent",
  "We Build For People",
  "We Ship With Purpose",
  "We Scale Together",
] as const;

export function SkillsSection() {
  return (
    <div
      aria-hidden="true"
      className="skills-marquee-band w-full overflow-hidden border-y border-border py-5 sm:py-6"
    >
      <div className="animate-mobx-marquee flex w-max items-center whitespace-nowrap">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center">
            {STUDIO_STATEMENTS.map((item) => (
              <span
                key={`${dup}-${item}`}
                className="inline-flex items-center text-[clamp(1.1rem,2.2vw,2.1rem)] font-light tracking-[-0.02em] text-foreground uppercase"
              >
                <span className="px-5 sm:px-7">{item}</span>
                <span className="inline-block size-1.5 rounded-full bg-foreground/65" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
