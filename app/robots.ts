import type { MetadataRoute } from "next";

const siteUrl = "https://cd-mackaybiosciences.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/guides", "/dictionary", "/science-assistant", "/lab", "/privacy", "/terms"],
      disallow: ["/members", "/community", "/messages", "/login", "/register", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
