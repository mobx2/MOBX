import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SKILL_GROUPS } from "@/data/portfolio";

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24"
    >
      <h2 className="mb-8 font-serif text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.08] tracking-[-0.02em] text-foreground md:mb-12">
        Technical Skills
      </h2>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-10">
        {SKILL_GROUPS.map((group) => (
          <div key={group.title} className="flex min-w-0 flex-col gap-4">
            <Separator />
            <h3 className="font-sans text-lg font-medium text-foreground">
              {group.title}
            </h3>
            <div className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <Badge
                  key={item}
                  variant="secondary"
                  className="h-auto whitespace-normal px-2.5 py-1 text-left"
                >
                  {item}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
