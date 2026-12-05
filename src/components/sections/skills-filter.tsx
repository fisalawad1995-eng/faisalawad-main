"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { m } from "framer-motion";
import { skillCategories } from "@/data/skills";
import type { SkillFilterId } from "@/types/portfolio";

const tabs: { id: SkillFilterId; label: string }[] = [
  { id: "all", label: "All Technologies" },
  ...skillCategories.map((c) => ({ id: c.id, label: c.tabLabel })),
];

export function SkillsFilter() {
  const [selected, setSelected] = useState<SkillFilterId>("all");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const panelId = `${baseId}-panel`;

  const visibleSkills = useMemo(
    () =>
      skillCategories
        .filter((c) => selected === "all" || c.id === selected)
        .flatMap((c) => c.skills.map((s) => ({ ...s, category: c.label }))),
    [selected]
  );

  // Roving focus between tabs, per the WAI-ARIA tabs pattern.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;
    e.preventDefault();
    setSelected(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label="Filter skills by category" className="flex justify-center flex-wrap gap-2">
        {tabs.map((tab, i) => {
          const isSelected = selected === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelected(tab.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                isSelected
                  ? "bg-cyan-500 text-slate-950 font-semibold shadow-lg shadow-cyan-500/25"
                  : "bg-slate-900/60 text-slate-300 hover:text-white border border-white/5 hover:border-white/10"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={`${baseId}-tab-${selected}`}>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleSkills.map((skill, index) => (
            <m.li
              key={skill.name}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.04 }}
              className="p-5 rounded-2xl bg-slate-900/50 backdrop-blur-md border border-white/5 hover:border-cyan-500/40 hover:bg-slate-900/80 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-base font-semibold text-white group-hover:text-cyan-300 transition-colors">
                    {skill.name}
                  </h3>
                  <span className="shrink-0 text-[10px] font-medium uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {skill.level}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-light">{skill.desc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 text-[10px] text-slate-400 uppercase tracking-wider">
                {skill.category}
              </div>
            </m.li>
          ))}
        </ul>
      </div>
    </>
  );
}
