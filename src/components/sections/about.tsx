import { Code, Layers, Network, Sparkles } from "lucide-react";

const pillars = [
  {
    icon: Network,
    color: "text-cyan-300",
    title: "Telecom Infrastructure",
    text: "Deep proficiency in FTTH optical topologies, Nokia OLTs, Huawei NCE, last-mile diagnostics, and high-availability transmission continuity.",
  },
  {
    icon: Code,
    color: "text-violet-300",
    title: "ERP & Full-Stack",
    text: "End-to-end enterprise architectures, Python backends, Next.js, HTML, CSS, JavaScript front-ends, and robust RESTful API microservices.",
  },
  {
    icon: Layers,
    color: "text-emerald-300",
    title: "Digital Transformation",
    text: "Guiding businesses through operational modernization, customized user training, tier-2/tier-3 escalation resolution, and technical leadership.",
  },
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="w-full scroll-mt-28">
      <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-white/10 shadow-2xl relative overflow-hidden">
        <div aria-hidden="true" className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div aria-hidden="true" className="absolute bottom-0 left-0 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles size={14} aria-hidden="true" />
            <span>Executive Summary</span>
          </div>
          <h2 id="about-title" className="text-2xl sm:text-3xl font-serif font-bold text-white mb-6">
            Dual-Discipline Engineering: Telecom Networks Meets Enterprise Software
          </h2>

          <p className="text-slate-300 leading-relaxed font-light text-base sm:text-lg mb-8">
            Computer Technology Engineer with parallel, equally deep expertise in telecommunications network engineering
            and ERP / full-stack software development. Engineered and supported FTTH network infrastructure using industry
            tools such as Cisco Systems, QGIS, Nokia AMS, and Huawei iMaster NCE, while also architecting end-to-end ERP
            systems with Python, JavaScript, and Next.js.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-white/10">
            {pillars.map(({ icon: Icon, color, title, text }) => (
              <div key={title} className="space-y-2">
                <h3 className={`flex items-center gap-2 ${color} font-semibold text-sm`}>
                  <Icon size={18} aria-hidden="true" />
                  <span>{title}</span>
                </h3>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed font-light">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
