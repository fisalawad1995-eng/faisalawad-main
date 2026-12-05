import type { SkillCategory } from "@/types/portfolio";

export const skillCategories: SkillCategory[] = [
  {
    id: "telecom",
    label: "Telecom & Networking",
    tabLabel: "Telecom & Networking",
    skills: [
      { name: "FTTH Network Engineering", level: "Advanced", desc: "Fiber-to-the-home architecture, optical distribution & last-mile fiber connectivity" },
      { name: "Cisco Systems (CCNA)", level: "Certified", desc: "Routing, switching, VLANs, subnetting, enterprise network security" },
      { name: "Nokia AMS", level: "Proficient", desc: "Access Management System for fiber optical line terminals (OLT)" },
      { name: "Huawei iMaster NCE", level: "Proficient", desc: "Network Cloud Engine for automated telecom service provisioning" },
      { name: "QGIS Geomatics", level: "Proficient", desc: "Geographic spatial mapping of fiber cables and splitters" },
      { name: "Network Diagnostics", level: "Expert", desc: "Signal loss, OTDR troubleshooting, packet inspection, last-mile fixes" },
      { name: "Postman & API Testing", level: "Proficient", desc: "Automated test collections, endpoint latency checks, payload verification" }
    ]
  },
  {
    id: "software",
    label: "Software & ERP Development",
    tabLabel: "Software & ERP",
    skills: [
      { name: "Python", level: "Advanced", desc: "Backend business logic, data processing scripts, ERP automation services" },
      { name: "Next.js & React 19", level: "Advanced", desc: "Server components, modern SSR/SSG web applications, state management" },
      { name: "HTML5, CSS3 & JavaScript", level: "Advanced", desc: "Responsive user interfaces, cross-browser compatibility, DOM scripting" },
      { name: "ERP System Architecture", level: "Advanced", desc: "Modular design: inventory, invoicing, CRM, roles & permissions" },
      { name: "RESTful API Engineering", level: "Advanced", desc: "Design, schema definitions, authentication, database querying" },
      { name: "Tailwind CSS & UI/UX", level: "Advanced", desc: "Responsive design, micro-animations, accessible modern web layouts" }
    ]
  },
  {
    id: "consulting",
    label: "Consulting & Operations",
    tabLabel: "Consulting & Operations",
    skills: [
      { name: "Tier-2/Tier-3 Escalation Management", level: "Expert", desc: "Resolving complex ISP, broadband, and FTTH connectivity faults" },
      { name: "Digital Transformation Consulting", level: "Specialist", desc: "Transitioning manual business operations into structured ERP workflows" },
      { name: "Client Onboarding & Training", level: "Expert", desc: "User training workshops, system documentation, rapid adoption programs" },
      { name: "SLA & KPI Tracking", level: "Proficient", desc: "Enforcing internal Service Level Agreements, turnaround timeframes & metrics" },
      { name: "Cross-Functional Collaboration", level: "Expert", desc: "Uniting field technicians, network engineers, software developers, and executive stakeholders" }
    ]
  }
];
