"use client";

import { useCallback, useId, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowUpRight, Check, ChevronDown, Copy, MessageCircle, Phone, Sparkles } from "lucide-react";
import { profile } from "@/data/profile";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useDismiss } from "@/hooks/use-dismiss";

const copyItems = [
  { key: "email", label: "Email", value: profile.email, display: profile.email, href: `mailto:${profile.email}` },
  { key: "phone", label: "Phone", value: profile.phone.e164, display: profile.phone.display, href: `tel:${profile.phone.e164}` },
] as const;

export function ContactMenu() {
  const [open, setOpen] = useState(false);
  const { copiedKey, copy } = useCopyToClipboard();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, containerRef, buttonRef);

  const copiedLabel = copyItems.find((item) => item.key === copiedKey)?.label;

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
          open
            ? "bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)]"
            : "bg-slate-800/80 hover:bg-slate-700/80 text-cyan-300 border-cyan-500/30 hover:border-cyan-400/50"
        }`}
      >
        <Phone size={13} aria-hidden="true" className={open ? "text-slate-950" : "text-cyan-400"} />
        <span className="sr-only sm:not-sr-only">Direct Contacts</span>
        <ChevronDown
          size={13}
          aria-hidden="true"
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* Announce copy results to screen readers. */}
      <span className="sr-only" role="status" aria-live="polite">
        {copiedLabel ? `${copiedLabel} copied to clipboard` : ""}
      </span>

      <AnimatePresence>
        {open && (
          <m.div
            id={panelId}
            role="region"
            aria-label="Direct contacts"
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 mt-3 w-[min(20rem,calc(100vw-1.5rem))] p-4 rounded-2xl bg-slate-900/95 backdrop-blur-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-950/60 z-50 text-left"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
              <span className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={12} aria-hidden="true" className="text-cyan-400" /> Direct Contacts
              </span>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Online / Available
              </span>
            </div>

            <div className="space-y-2.5">
              {copyItems.map((item) => {
                const copied = copiedKey === item.key;
                return (
                  <div
                    key={item.key}
                    className="p-2.5 rounded-xl bg-slate-800/70 border border-white/5 hover:border-cyan-500/30 transition-all flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">{item.label}</div>
                      <a
                        href={item.href}
                        className="text-xs font-medium text-slate-200 hover:text-cyan-400 truncate block"
                      >
                        {item.display}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => copy(item.value, item.key)}
                      className="px-2.5 py-1 rounded-lg bg-slate-700/80 hover:bg-slate-600 text-slate-200 text-xs flex items-center gap-1 shrink-0 transition-colors"
                      aria-label={`Copy ${item.label.toLowerCase()}`}
                    >
                      {copied ? (
                        <Check size={12} aria-hidden="true" className="text-emerald-400" />
                      ) : (
                        <Copy size={12} aria-hidden="true" />
                      )}
                      <span className="text-[11px]">{copied ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                );
              })}

              <a
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 hover:text-emerald-200 text-xs font-medium flex items-center justify-center gap-2 transition-all"
              >
                <MessageCircle size={14} aria-hidden="true" className="text-emerald-400" />
                <span>Chat on WhatsApp Directly</span>
                <ArrowUpRight size={12} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
