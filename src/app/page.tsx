import { SmokeBackdrop } from "@/components/background/smoke-backdrop";
import { PersonJsonLd } from "@/components/seo/person-json-ld";
import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { Education } from "@/components/sections/education";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { Simulation } from "@/components/sections/simulation";
import { Skills } from "@/components/sections/skills";

export default function Home() {
  return (
    <div
      id="top"
      className="relative min-h-screen w-full flex flex-col items-center bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200"
    >
      <PersonJsonLd />
      <SmokeBackdrop color="#06b6d4" />
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex flex-col items-center px-4 sm:px-6 lg:px-8 w-full max-w-5xl py-12 md:py-16 space-y-24 focus:outline-none"
      >
        <Hero />
        <Simulation />
        <About />
        <Experience />
        <Skills />
        <Education />
        <Contact />
      </main>

      <div className="relative z-10 w-full max-w-5xl px-4 sm:px-6 lg:px-8 pt-12 md:pt-8 pb-12 md:pb-16">
        <SiteFooter />
      </div>
    </div>
  );
}
