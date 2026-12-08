"use client";

import { useEffect, useState } from "react";

type Story = { title: string; url: string; source: string; publishedAt: string | null; summary: string };
type NewsResponse = { stories: Story[]; updatedAt: string; unavailable: boolean };

export default function ScienceNews() {
  const [data, setData] = useState<NewsResponse | null>(null);
  useEffect(() => {
    let active = true;
    fetch("/api/science-news").then((response) => {
      if (!response.ok) throw new Error("Science news is temporarily unavailable");
      return response.json() as Promise<NewsResponse>;
    }).then((result) => { if (active) setData(result); })
      .catch(() => { if (active) setData({ stories: [], updatedAt: "", unavailable: true }); });
    return () => { active = false; };
  }, []);

  return <section className="science-news" aria-labelledby="science-news-title">
    <div className="science-news-heading"><div><div className="eyebrow">RESEARCH & DISCOVERY</div><h2 id="science-news-title">Science news</h2></div><span className="science-news-cadence">Updated daily</span></div>
    <p className="science-news-intro">Recent discoveries and research updates from trusted scientific institutions.</p>
    {!data && <div className="science-news-grid" aria-live="polite"><div className="panel science-news-empty">Loading the latest science news…</div></div>}
    {data?.unavailable && <div className="panel science-news-empty" role="status">Science news is temporarily unavailable. Please check back shortly.</div>}
    {data && !data.unavailable && <>
      <div className="science-news-grid">{data.stories.map((story) => <article className="panel science-story" key={story.url}>
        <div className="science-story-meta"><span>{story.source}</span>{story.publishedAt && <time dateTime={story.publishedAt}>{new Date(story.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</time>}</div>
        <h3><a href={story.url} target="_blank" rel="noopener noreferrer">{story.title}<span className="visually-hidden"> (opens in a new tab)</span></a></h3>
        {story.summary && <p>{story.summary}</p>}
        <a className="science-story-link" href={story.url} target="_blank" rel="noopener noreferrer">Read at source <span aria-hidden="true">↗</span></a>
      </article>)}</div>
      <p className="science-news-note">Headlines and short summaries are provided by the original publishers. Stories are updated daily when the homepage is visited; dates reflect each publisher’s release date.</p>
    </>}
  </section>;
}
