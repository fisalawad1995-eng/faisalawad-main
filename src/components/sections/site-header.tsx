import { FileText, MessageCircle } from "lucide-react";
import { navLinks, profile } from "@/data/profile";
import { ContactMenu } from "@/components/header/contact-menu";
import { MobileNav } from "@/components/header/mobile-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-4 z-50 w-full max-w-5xl px-3 sm:px-4">
      <div className="relative flex items-center justify-between gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 rounded-full bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/50">
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <MobileNav />
          <a
            href="#top"
            className="flex items-center gap-2 text-white font-medium text-xs sm:text-sm group shrink-0"
            aria-label={`${profile.shortName} — back to top`}
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-emerald-400 motion-safe:animate-pulse shadow-[0_0_8px_#34d399]"
            />
            <span className="font-semibold tracking-wide group-hover:text-cyan-400 transition-colors uppercase">
              {profile.shortName}
            </span>
          </a>
        </div>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-3.5 text-xs text-slate-300 font-medium">
          {navLinks.map((link) =>
            "accent" in link && link.accent ? (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-amber-400 transition-colors flex items-center gap-1.5 text-amber-300 font-medium whitespace-nowrap"
              >
                <span className="text-sm" aria-hidden="true">
                  🍜
                </span>
                <span>{link.label}</span>
              </a>
            ) : (
              <a key={link.href} href={link.href} className="hover:text-cyan-400 transition-colors whitespace-nowrap">
                {link.label}
              </a>
            )
          )}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <ContactMenu />

          <a
            href={profile.resume.pdf}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Resume (PDF, opens in a new tab)"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-medium border border-cyan-500/30 transition-all motion-safe:hover:scale-105 motion-safe:active:scale-95"
          >
            <FileText size={13} aria-hidden="true" />
            <span className="hidden sm:inline">Resume</span>
          </a>

          <a
            href={profile.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp (opens in a new tab)"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-medium border border-emerald-500/30 transition-all motion-safe:hover:scale-105 motion-safe:active:scale-95"
          >
            <MessageCircle size={13} aria-hidden="true" />
            <span className="hidden md:inline">WhatsApp</span>
          </a>
        </div>
      </div>
    </header>
  );
}
