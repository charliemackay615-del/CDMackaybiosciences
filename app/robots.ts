import type { MetadataRoute } from "next";

const siteUrl = "https://cdmbio.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/guides", "/dictionary", "/science-assistant", "/privacy", "/terms", "/register"],
      disallow: ["/members", "/community", "/messages", "/login", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
