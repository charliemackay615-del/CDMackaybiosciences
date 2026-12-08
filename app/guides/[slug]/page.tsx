import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guides } from "../content";
import ShareGuide from "../ShareGuide";

const siteUrl = "https://cd-mackaybiosciences.vercel.app";

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const guide = guides.find((item) => item.slug === params.slug);
  if (!guide) return { title: "Guide not found | CDMackaybiosciences" };
  return {
    title: `${guide.title} | CDMackaybiosciences`,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      type: "article",
      url: `${siteUrl}/guides/${guide.slug}`,
      siteName: "CDMackaybiosciences",
      title: guide.title,
      description: guide.description,
    },
  };
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const guide = guides.find((item) => item.slug === params.slug);
  if (!guide) notFound();

  return <main className="guide-detail">
    <nav className="guide-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">›</span><Link href="/guides">Student guides</Link><span aria-hidden="true">›</span><span>{guide.shortTitle}</span></nav>
    <article>
      <header className="guide-detail-header">
        <div className="eyebrow">BIOLOGY STUDENT GUIDE</div>
        <h1>{guide.title}</h1>
        <p>{guide.description}</p>
        <div className="guide-byline"><span>{guide.audience}</span><span>Updated 8 December 2026</span></div>
        <ShareGuide title={guide.title} />
      </header>
      <div className="guide-review-note notice safe"><strong>Learning resource.</strong> This educational overview is not formally expert-reviewed. Use the linked references to check details, and follow your course or supervisor’s guidance.</div>
      <div className="guide-body">
        {guide.sections.map((section) => <section className="guide-section" key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {section.steps && <ol>{section.steps.map((step) => <li key={step}>{step}</li>)}</ol>}
          {section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
        </section>)}
        <section className="guide-sources" aria-labelledby="guide-sources-title">
          <h2 id="guide-sources-title">Sources and further reading</h2>
          <p>These references support the overview and offer more detail. Follow the source for its latest version.</p>
          <ul>{guide.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label} <span aria-hidden="true">↗</span></a></li>)}</ul>
        </section>
      </div>
      <aside className="guide-related" aria-label="Related resources">
        <div><div className="eyebrow">KEEP EXPLORING</div><h2>Related resources</h2></div>
        <ul>{guide.related.map((item) => <li key={`${item.href}-${item.label}`}><Link href={item.href}>{item.label} <span aria-hidden="true">→</span></Link></li>)}</ul>
      </aside>
      <p className="guide-feedback">Found something unclear or out of date? <a href="mailto:charliemackay99@outlook.com?subject=Biology%20guide%20feedback">Send guide feedback</a>.</p>
    </article>
  </main>;
}
