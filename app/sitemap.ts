import type { MetadataRoute } from "next";

const siteUrl = "https://cd-mackaybiosciences.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/dictionary", "/science-assistant", "/lab", "/privacy", "/terms"];
  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "/dictionary" ? "monthly" as const : "weekly" as const,
    priority: route === "" ? 1 : route === "/dictionary" ? 0.9 : 0.7,
  }));
}
