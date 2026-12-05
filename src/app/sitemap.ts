import type { MetadataRoute } from "next";
import { profile } from "@/data/profile";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: siteUrl, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}${profile.resume.pdf}`, lastModified, changeFrequency: "monthly", priority: 0.6 },
  ];
}
