"use client";

import { useCallback, useId, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Menu, X } from "lucide-react";
import { navLinks } from "@/data/profile";
import { useDismiss } from "@/hooks/use-dismiss";

/** Section navigation for screens below `lg`, where the inline nav is hidden. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, containerRef, buttonRef);

  return (
    <div className="relative lg:hidden" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close section menu" : "Open section menu"}
        className="flex items-center justify-center h-7 w-7 rounded-full bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-white/10 transition-colors"
      >
        {open ? <X size={14} aria-hidden="true" /> : <Menu size={14} aria-hidden="true" />}
      </button>

      <AnimatePresence>
        {open && (
          <m.nav
            id={panelId}
            aria-label="Sections"
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 mt-3 w-56 p-2 rounded-2xl bg-slate-900/95 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-black/60 z-50"
          >
            <ul className="flex flex-col">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={close}
                    className={`block px-3 py-2 rounded-xl text-sm transition-colors hover:bg-white/5 ${
                      "accent" in link && link.accent ? "text-amber-300 hover:text-amber-200" : "text-slate-200 hover:text-cyan-400"
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </m.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
