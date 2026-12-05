export interface Responsibility {
  title: string;
  desc: string;
}

export interface CompetencyGroup {
  category: string;
  items: string[];
}

export interface Experience {
  role: string;
  company: string;
  location: string;
  period: string;
  type: string;
  coreSummary: string;
  responsibilities: Responsibility[];
  competencyGroups: CompetencyGroup[];
}

export type SkillCategoryId = "telecom" | "software" | "consulting";
export type SkillFilterId = "all" | SkillCategoryId;

export interface Skill {
  name: string;
  level: string;
  desc: string;
}

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  /** Shorter label used on the filter tabs. */
  tabLabel: string;
  skills: Skill[];
}

export interface HeroStat {
  label: string;
  value: string;
  sub: string;
}
