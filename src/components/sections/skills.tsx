import { Code } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { SkillsFilter } from "./skills-filter";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="w-full scroll-mt-28 space-y-8">
      <SectionHeading
        id="skills-title"
        icon={Code}
        eyebrow="Technical Repertoire"
        title="Skills & Engineering Stack"
        description="Comprehensive technical toolkit spanning optical telecommunications hardware, network operating systems, and enterprise full-stack development."
      />
      <SkillsFilter />
    </section>
  );
}
