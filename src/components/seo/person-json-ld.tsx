import { certification, degree } from "@/data/education";
import { experiences } from "@/data/experience";
import { profile } from "@/data/profile";
import { siteUrl } from "@/lib/site";

/** schema.org Person structured data, so search engines can show a rich profile result. */
export function PersonJsonLd() {
  const current = experiences[0];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: siteUrl,
    jobTitle: current.role,
    description: profile.description,
    email: `mailto:${profile.email}`,
    telephone: profile.phone.e164,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location.city,
      addressCountry: profile.location.countryCode,
    },
    worksFor: { "@type": "Organization", name: current.company },
    alumniOf: { "@type": "CollegeOrUniversity", name: degree.institution },
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      name: certification.name,
      credentialCategory: "certification",
      recognizedBy: { "@type": "Organization", name: certification.issuer },
    },
    knowsLanguage: profile.languages.map((l) => l.name),
    knowsAbout: ["FTTH", "ERP Systems", "Python", "Next.js", "Cisco Networking", "Telecommunications"],
    sameAs: [profile.linkedin.url],
  };

  return (
    <script
      type="application/ld+json"
      // Escape "<" so no string in the data can close the script tag (per Next.js JSON-LD guidance).
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
