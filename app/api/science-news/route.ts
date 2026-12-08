import { NextResponse } from "next/server";

export const revalidate = 86_400;

type ScienceStory = { title: string; url: string; source: string; publishedAt: string | null; summary: string };

const feeds = [
  { source: "NIH Research Matters", url: "https://www.nih.gov/nih-research-matters/feed.xml", hosts: ["nih.gov", "www.nih.gov"] },
  { source: "National Science Foundation", url: "https://www.nsf.gov/rss/rss_www_news.xml", hosts: ["nsf.gov", "www.nsf.gov"] },
  { source: "NASA", url: "https://www.nasa.gov/rss/dyn/breaking_news.rss", hosts: ["nasa.gov", "www.nasa.gov"] },
];

function decodeXml(value: string) {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16))).replace(/\s+/g, " ").trim();
}

function field(item: string, name: string) {
  const match = item.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)<\\/${name}>`, "i"));
  return match ? decodeXml(match[1]) : "";
}

function parseFeed(xml: string, feed: typeof feeds[number]): ScienceStory[] {
  const entries = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];
  return entries.flatMap((entry) => {
    const title = field(entry, "title");
    const rawUrl = field(entry, "link") || field(entry, "guid");
    if (!title || !rawUrl) return [];
    try {
      const link = new URL(rawUrl, feed.url);
      if (link.protocol !== "https:" || !feed.hosts.includes(link.hostname)) return [];
      const rawDate = field(entry, "pubDate") || field(entry, "dc:date") || field(entry, "published");
      const date = rawDate ? new Date(rawDate) : null;
      return [{
        title: title.slice(0, 240), url: link.toString(), source: feed.source,
        publishedAt: date && !Number.isNaN(date.getTime()) ? date.toISOString() : null,
        summary: (field(entry, "description") || field(entry, "summary")).slice(0, 260),
      }];
    } catch { return []; }
  });
}

export async function GET() {
  const results = await Promise.allSettled(feeds.map(async (feed) => {
    const response = await fetch(feed.url, {
      headers: { Accept: "application/rss+xml, application/xml, text/xml" },
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error(`Feed returned ${response.status}`);
    return parseFeed(await response.text(), feed);
  }));
  const stories = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  const unique = [...new Map(stories.map((story) => [story.url, story])).values()];
  unique.sort((a, b) => (Date.parse(b.publishedAt || "") || 0) - (Date.parse(a.publishedAt || "") || 0));
  if (!unique.length) return NextResponse.json({ stories: [], updatedAt: new Date().toISOString(), unavailable: true }, {
    status: 502, headers: { "Cache-Control": "no-store" },
  });
  return NextResponse.json({ stories: unique.slice(0, 9), updatedAt: new Date().toISOString(), unavailable: false }, {
    headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600" },
  });
}
