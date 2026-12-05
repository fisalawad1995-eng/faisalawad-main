import * as m from "framer-motion/m";
import { Award, Briefcase, Mail, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { heroStats, profile } from "@/data/profile";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="text-center flex flex-col items-center pt-8 md:pt-12 w-full">
      <m.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/80 border border-cyan-500/30 text-cyan-300 text-xs md:text-sm font-medium mb-6 shadow-lg shadow-cyan-950/40"
      >
        <Sparkles size={14} aria-hidden="true" className="text-cyan-400" />
        <span>{profile.headline}</span>
      </m.div>

      {/* The title and tagline are the LCP candidates: they render visible on the server and only
          slide in, so the largest paint never waits for JavaScript to hydrate. */}
      <m.h1
        id="hero-title"
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.1, duration: 0.7 }}
        className="font-serif bg-gradient-to-b from-white via-slate-100 to-slate-400 py-2 bg-clip-text text-transparent font-bold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight uppercase drop-shadow-md"
      >
        {profile.name}
      </m.h1>

      <m.p
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.2, duration: 0.7 }}
        className="mt-4 font-sans font-medium text-slate-300 text-base sm:text-lg md:text-2xl max-w-3xl leading-relaxed"
      >
        Bridging infrastructure-grade <span className="text-cyan-400 font-semibold">FTTH Telecom Networks</span> and
        scalable <span className="text-violet-400 font-semibold">Enterprise ERP</span>.
      </m.p>

      <m.ul
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.7 }}
        aria-label="Highlights"
        className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs md:text-sm text-slate-400"
      >
        <li className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/60 border border-white/5">
          <MapPin size={13} aria-hidden="true" className="text-cyan-400" /> {profile.location.city},{" "}
          {profile.location.country}
        </li>
        <li className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/60 border border-white/5">
          <ShieldCheck size={13} aria-hidden="true" className="text-emerald-400" /> Cisco CCNA Certified
        </li>
        <li className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/60 border border-white/5">
          <Award size={13} aria-hidden="true" className="text-violet-400" /> Bachelor of Engineering
        </li>
      </m.ul>

      <m.ul
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.8 }}
        aria-label="Key facts"
        className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl"
      >
        {heroStats.map((stat) => (
          <li
            key={stat.label}
            className="p-4 rounded-2xl bg-slate-900/50 backdrop-blur-md border border-white/5 text-center hover:border-cyan-500/30 transition-colors group flex flex-col justify-between"
          >
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-300 mt-1">{stat.label}</div>
            </div>
            <div className="text-[11px] text-slate-400 mt-2 leading-snug">{stat.sub}</div>
          </li>
        ))}
      </m.ul>

      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.7 }}
        className="mt-10 flex flex-wrap items-center justify-center gap-4"
      >
        <a
          href="#experience"
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium text-sm shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98] transition-all flex items-center gap-2"
        >
          <Briefcase size={16} aria-hidden="true" />
          <span>Explore Experience</span>
        </a>

        <a
          href="#contact"
          className="px-6 py-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 hover:text-white font-medium text-sm border border-white/10 hover:border-white/20 motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98] transition-all flex items-center gap-2"
        >
          <Mail size={16} aria-hidden="true" />
          <span>Contact & Connect</span>
        </a>
      </m.div>
    </section>
  );
}
