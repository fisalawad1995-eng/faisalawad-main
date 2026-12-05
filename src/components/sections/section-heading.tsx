import type { LucideIcon } from "lucide-react";

interface SectionHeadingProps {
  id: string;
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description?: string;
}

/** Centered eyebrow + serif title + optional lead paragraph used by most sections. */
export function SectionHeading({ id, icon: Icon, eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="text-center max-w-xl mx-auto">
      <div className="inline-flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
        <Icon size={14} aria-hidden="true" />
        <span>{eyebrow}</span>
      </div>
      <h2 id={id} className="text-3xl sm:text-4xl font-serif font-bold text-white">
        {title}
      </h2>
      {description && <p className="text-slate-400 text-sm mt-2">{description}</p>}
    </div>
  );
}
