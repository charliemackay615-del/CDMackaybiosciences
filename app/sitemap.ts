import type { MetadataRoute } from "next";

const siteUrl = "https://cd-mackaybiosciences.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/guides",
    "/guides/how-to-read-a-research-paper",
    "/guides/pcr-explained-for-biology-students",
    "/guides/your-first-bioinformatics-project",
    "/dictionary",
    "/science-assistant",
    "/lab",
    "/privacy",
    "/terms",
    "/register",
  ];
  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "/dictionary" || route === "/register" ? "monthly" as const : "weekly" as const,
    priority: route === "" ? 1 : route === "/guides" ? 0.9 : route.startsWith("/guides/") ? 0.8 : route === "/dictionary" ? 0.9 : 0.7,
  }));
}
