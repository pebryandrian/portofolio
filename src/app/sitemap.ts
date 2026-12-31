import type { MetadataRoute } from "next";
import { portfolio } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  // Tanggal statis agar sitemap bisa diprerender (Cache Components).
  const lastModified = "2026-12-30";

  return [
    {
      url: portfolio.url,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
