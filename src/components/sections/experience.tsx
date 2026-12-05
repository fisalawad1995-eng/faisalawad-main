import * as m from "framer-motion/m";
import { Briefcase, Calendar, CheckCircle2, MapPin, Sparkles, Terminal } from "lucide-react";
import { experiences } from "@/data/experience";
import { SectionHeading } from "./section-heading";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="w-full scroll-mt-28 space-y-8">
      <SectionHeading
        id="experience-title"
        icon={Briefcase}
        eyebrow="Career Trajectory"
        title="Professional Experience"
        description="Demonstrated track record across telecommunications back-office systems, live network diagnostics, and full-scale ERP deployments."
      />

      <ol className="relative border-l-2 border-slate-800 ml-4 md:ml-8 space-y-12 pl-6 md:pl-10">
        {experiences.map((exp, index) => (
          <m.li
            key={`${exp.company}-${exp.role}`}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="relative group"
          >
            <span
              aria-hidden="true"
              className="absolute -left-[31px] md:-left-[47px] top-1.5 h-4 w-4 rounded-full bg-slate-950 border-2 border-cyan-400 group-hover:bg-cyan-400 motion-safe:group-hover:scale-125 transition-all shadow-[0_0_10px_#06b6d4]"
            />

            <article className="p-6 md:p-8 rounded-3xl bg-slate-900/60 backdrop-blur-md border border-white/5 hover:border-cyan-500/30 transition-all shadow-xl group-hover:shadow-cyan-950/20 space-y-6">
              <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/5">
                <div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 inline-block mb-2">
                    {exp.type}
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {exp.role}
                  </h3>
                  <div className="text-sm font-medium text-slate-300 flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-violet-400 font-semibold">{exp.company}</span>
                    <span aria-hidden="true">•</span>
                    <span className="text-slate-400 flex items-center gap-1">
                      <MapPin size={12} aria-hidden="true" /> {exp.location}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800/60 px-3 py-1.5 rounded-lg border border-white/5 self-start sm:self-center">
                  <Calendar size={13} aria-hidden="true" className="text-cyan-400" />
                  <span>{exp.period}</span>
                </div>
              </header>

              <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/20">
                <div className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Sparkles size={12} aria-hidden="true" /> Core Professional Summary
                </div>
                <p className="text-slate-200 text-xs sm:text-sm font-light leading-relaxed">{exp.coreSummary}</p>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <CheckCircle2 size={13} aria-hidden="true" className="text-cyan-400" /> Key Responsibilities &
                  Achievements
                </h4>
                <ul className="grid grid-cols-1 gap-2.5">
                  {exp.responsibilities.map((resp) => (
                    <li
                      key={resp.title}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 font-light leading-relaxed bg-slate-800/30 p-3 rounded-xl border border-white/[0.03]"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-cyan-400 mt-2 shrink-0 shadow-[0_0_6px_#22d3ee]"
                      />
                      <div>
                        <strong className="font-semibold text-slate-100">{resp.title}: </strong>
                        <span className="text-slate-300">{resp.desc}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {exp.competencyGroups.length > 0 && (
                <div className="pt-4 border-t border-white/5 space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Terminal size={13} aria-hidden="true" className="text-violet-400" /> Key Skills & Competencies
                  </h4>
                  <div className="space-y-2">
                    {exp.competencyGroups.map((grp) => (
                      <div key={grp.category} className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
                        <span className="font-semibold text-cyan-300/90 min-w-[160px] text-[11px] uppercase tracking-wide">
                          {grp.category}:
                        </span>
                        <ul className="flex flex-wrap gap-1.5">
                          {grp.items.map((skill) => (
                            <li
                              key={skill}
                              className="text-[11px] px-2.5 py-0.5 rounded-md bg-slate-800/80 text-slate-200 border border-white/5"
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          </m.li>
        ))}
      </ol>
    </section>
  );
}
