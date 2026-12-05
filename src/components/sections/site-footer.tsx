import { profile } from "@/data/profile";

export function SiteFooter() {
  // Rendered on the server at build time, so there is no client/server year mismatch.
  const year = new Date().getFullYear();

  return (
    <footer className="w-full pt-8 border-t border-white/5 text-center text-xs text-slate-400 space-y-2">
      <p>
        © {year} {profile.name} • {profile.jobTitle}
      </p>
      <p className="text-[11px] text-slate-400">Built with Next.js, Framer Motion & Tailwind CSS</p>
    </footer>
  );
}
