import { ContactSection } from "@/components/ContactSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { HeroSection } from "@/components/HeroSection";
import { InkCursor } from "@/components/InkCursor";
import { InkLoader } from "@/components/InkLoader";
import { IntroStatement } from "@/components/IntroStatement";
import { ProjectsSection } from "@/components/ProjectsSection";
import { SkillsSection } from "@/components/SkillsSection";
import { ThemeTogglePill } from "@/components/ThemeTogglePill";

export default function HomePage() {
  return (
    <div className="relative min-h-dvh w-full">
      <InkLoader />
      <InkCursor />
      <ThemeTogglePill />

      <main id="main-content">
        <HeroSection />
        <IntroStatement />
        <ProjectsSection />
        <SkillsSection />
        <ExperienceSection />
      </main>

      <ContactSection />
    </div>
  );
}
