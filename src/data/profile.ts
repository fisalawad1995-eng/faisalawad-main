import type { HeroStat } from "@/types/portfolio";

/**
 * Single source of truth for identity and contact details.
 * Every link, label and piece of metadata on the site reads from here.
 */
export const profile = {
  name: "Faisal Awad Isam",
  shortName: "Faisal Awad",
  headline: "ERP Architect & Telecommunications Engineer",
  jobTitle: "Computer Technology Engineer",
  description:
    "Computer Technology Engineer bridging FTTH telecom networks and enterprise ERP software — Cisco CCNA certified, building full-stack ERP systems with Python and Next.js in Baghdad, Iraq.",
  location: { city: "Baghdad", country: "Iraq", countryCode: "IQ" },
  email: "faisal.awad.1995@gmail.com",
  phone: {
    /** E.164 format, used for tel: links and copy-to-clipboard. */
    e164: "+9647749737772",
    display: "+964 774 973 7772",
  },
  whatsappUrl: "https://wa.me/9647749737772",
  linkedin: {
    url: "https://www.linkedin.com/in/faisal-awad-4b9a4b1b1",
    handle: "in/faisal-awad-4b9a4b1b1",
  },
  resume: {
    pdf: "/Faisal_Awad_Resume.pdf",
    docx: "/Faisal_Awad_Resume.docx",
    docxFileName: "Faisal_Awad_Resume.docx",
  },
  languages: [
    { name: "Arabic", level: "Native / Fluent" },
    { name: "English", level: "Professional / Fluent" },
  ],
} as const;

export const heroStats: HeroStat[] = [
  { label: "Engineering Practice", value: "4+ Years", sub: "Telecom & Software" },
  { label: "Cisco Certified", value: "CCNA", sub: "Routing & Switching" },
  { label: "Systems Architecture", value: "Full ERP", sub: "Python & Next.js, HTML, CSS, and JavaScript" },
  { label: "Network Operations", value: "FTTH", sub: "Nokia & Huawei" },
];

export const navLinks = [
  { href: "#about", label: "About" },
  { href: "#simulation", label: "3D Noodles", accent: true },
  { href: "#experience", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#education", label: "Education & CCNA" },
  { href: "#contact", label: "Contact" },
] as const;
