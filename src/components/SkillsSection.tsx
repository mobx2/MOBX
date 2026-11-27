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
  );
}
