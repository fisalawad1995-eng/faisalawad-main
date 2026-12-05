import type { ReactNode } from "react";
import { ArrowUpRight, Download, FileText, Mail, MessageCircle } from "lucide-react";
import { profile } from "@/data/profile";
import { GlowCard } from "@/components/ui/spotlight-card";
import { LinkedinIcon } from "@/components/icons/linkedin-icon";
import { SectionHeading } from "./section-heading";

interface ContactCardProps {
  href: string;
  external?: boolean;
  glowColor: "green" | "purple" | "blue";
  hoverBorder: string;
  iconBg: string;
  accent: string;
  icon: ReactNode;
  title: string;
  detail: string;
  cta: string;
  srHint?: string;
}

function ContactCard({ href, external, glowColor, hoverBorder, iconBg, accent, icon, title, detail, cta, srHint }: ContactCardProps) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="w-full group rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
    >
      <GlowCard glowColor={glowColor} className={`cursor-pointer w-full h-64 ${hoverBorder} transition-all`}>
        <div className="flex flex-col items-center justify-center h-full w-full text-slate-200 group-hover:text-white transition-colors">
          <div className={`p-3 rounded-2xl ${iconBg} mb-4 motion-safe:group-hover:scale-110 transition-transform`} aria-hidden="true">
            {icon}
          </div>
          <h3 className="text-lg font-bold tracking-wide text-center">{title}</h3>
          <p className="text-slate-400 font-light mt-1 text-center text-xs truncate max-w-[180px]">{detail}</p>
          <span className={`mt-4 inline-flex items-center gap-1 text-[11px] ${accent} font-medium`}>
            {cta} <ArrowUpRight size={13} aria-hidden="true" />
          </span>
          {srHint && <span className="sr-only">{srHint}</span>}
        </div>
      </GlowCard>
    </a>
  );
}

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="w-full scroll-mt-28 space-y-8">
      <SectionHeading
        id="contact-title"
        icon={Mail}
        eyebrow="Get In Touch"
        title="Connect & Collaborate"
        description="Feel free to reach out via WhatsApp, Email, or connect directly through LinkedIn."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-center justify-center w-full">
        <ContactCard
          href={profile.whatsappUrl}
          external
          glowColor="green"
          hoverBorder="hover:border-emerald-500/50"
          iconBg="bg-emerald-500/10"
          accent="text-emerald-400"
          icon={<MessageCircle size={44} className="text-emerald-400 drop-shadow-md" strokeWidth={1.5} />}
          title="WhatsApp"
          detail={profile.phone.display}
          cta="Chat Directly"
          srHint="(opens in a new tab)"
        />
        <ContactCard
          href={profile.resume.pdf}
          external
          glowColor="purple"
          hoverBorder="hover:border-violet-500/50"
          iconBg="bg-violet-500/10"
          accent="text-violet-400"
          icon={<FileText size={44} className="text-violet-400 drop-shadow-md" strokeWidth={1.5} />}
          title="My Resume"
          detail="PDF · opens in browser"
          cta="View Resume"
          srHint="(PDF, opens in a new tab)"
        />
        <ContactCard
          href={`mailto:${profile.email}`}
          glowColor="blue"
          hoverBorder="hover:border-blue-500/50"
          iconBg="bg-blue-500/10"
          accent="text-blue-400"
          icon={<Mail size={44} className="text-blue-400 drop-shadow-md" strokeWidth={1.5} />}
          title="Email"
          detail={profile.email}
          cta="Send Message"
        />
        <ContactCard
          href={profile.linkedin.url}
          external
          glowColor="blue"
          hoverBorder="hover:border-sky-500/50"
          iconBg="bg-sky-500/10"
          accent="text-sky-400"
          icon={<LinkedinIcon size={44} className="text-sky-400 drop-shadow-md" strokeWidth={1.5} />}
          title="LinkedIn"
          detail={profile.linkedin.handle}
          cta="Connect Profile"
          srHint="(opens in a new tab)"
        />
      </div>

      <p className="text-center text-xs text-slate-400">
        Need an editable copy?{" "}
        <a
          href={profile.resume.docx}
          download={profile.resume.docxFileName}
          className="inline-flex items-center gap-1 text-violet-300 hover:text-violet-200 underline underline-offset-4 decoration-violet-500/40"
        >
          <Download size={12} aria-hidden="true" />
          Download the résumé as Word (.docx)
        </a>
      </p>
    </section>
  );
}
