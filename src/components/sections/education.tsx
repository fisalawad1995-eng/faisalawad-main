import { Award, Calendar, GraduationCap, MapPin, ShieldCheck, Terminal } from "lucide-react";
import { certification, degree } from "@/data/education";
import { profile } from "@/data/profile";
import { SectionHeading } from "./section-heading";

const languageColors = ["text-cyan-400", "text-violet-400"];

export function Education() {
  return (
    <section id="education" aria-labelledby="education-title" className="w-full scroll-mt-28 space-y-8">
      <SectionHeading
        id="education-title"
        icon={GraduationCap}
        eyebrow="Academic & Credentials"
        title="Education & Certifications"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="p-8 rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-white/10 hover:border-cyan-500/30 transition-all shadow-xl relative overflow-hidden group">
          <div aria-hidden="true" className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
            <GraduationCap size={120} className="text-cyan-400" />
          </div>
          <div className="relative z-10">
            <div
              aria-hidden="true"
              className="h-12 w-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-6 shadow-inner"
            >
              <GraduationCap size={24} />
            </div>
            <span className="text-xs font-medium text-cyan-400 uppercase tracking-wider">{degree.level}</span>
            <h3 className="text-xl sm:text-2xl font-bold text-white mt-1 mb-2">{degree.field}</h3>
            <p className="text-violet-400 font-medium text-sm">{degree.institution}</p>
            <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Calendar size={13} aria-hidden="true" /> {degree.period}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={13} aria-hidden="true" /> {degree.location}
              </span>
            </div>
            <p className="mt-4 text-xs sm:text-sm text-slate-300 font-light leading-relaxed">{degree.summary}</p>
          </div>
        </article>

        <article className="p-8 rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-white/10 hover:border-violet-500/30 transition-all shadow-xl relative overflow-hidden group">
          <div aria-hidden="true" className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
            <Award size={120} className="text-violet-400" />
          </div>
          <div className="relative z-10">
            <div
              aria-hidden="true"
              className="h-12 w-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-6 shadow-inner"
            >
              <Award size={24} />
            </div>
            <span className="text-xs font-medium text-violet-400 uppercase tracking-wider">{certification.kind}</span>
            <h3 className="text-xl sm:text-2xl font-bold text-white mt-1 mb-2">{certification.name}</h3>
            <p className="text-cyan-400 font-medium text-sm">{certification.issuer}</p>
            <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <ShieldCheck size={13} aria-hidden="true" className="text-emerald-400" /> Validated Credential
              </span>
            </div>
            <p className="mt-4 text-xs sm:text-sm text-slate-300 font-light leading-relaxed">{certification.summary}</p>
          </div>
        </article>
      </div>

      <div className="p-6 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div aria-hidden="true" className="h-10 w-10 rounded-xl bg-slate-800 flex items-center justify-center text-cyan-400">
            <Terminal size={20} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Language Proficiencies</h3>
            <p className="text-xs text-slate-400">Ready for regional & international enterprise environments</p>
          </div>
        </div>

        <ul className="flex flex-wrap justify-center items-center gap-3 text-xs">
          {profile.languages.map((lang, i) => (
            <li key={lang.name} className="px-3.5 py-1.5 rounded-full bg-slate-800/80 border border-white/5 text-slate-200">
              <strong className={languageColors[i % languageColors.length]}>{lang.name}:</strong> {lang.level}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
