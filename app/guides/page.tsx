import Link from "next/link";
import type { Metadata } from "next";
import { guides } from "./content";

export const metadata: Metadata = {
  title: "Biology Guides for Students | CDMackaybiosciences",
  description: "Clear, source-linked guides for biology students and early career researchers: reading papers, understanding PCR, and planning a first bioinformatics project.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndex() {
  return <main className="guide-index">
    <nav className="guide-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">›</span><span>Student guides</span></nav>
    <header className="guide-index-header">
      <div className="eyebrow">PRACTICAL BIOLOGY LEARNING</div>
      <h1>Biology guides for your next step</h1>
      <p>Short, source-linked guides for students and early career researchers. Each one explains a useful idea, points you to trusted references, and makes its limits clear.</p>
    </header>
    <div className="notice safe guide-review-note"><strong>About these guides:</strong> Educational introductions with references for further reading. They are not formally expert-reviewed. Check original sources and follow your course or supervisor’s guidance.</div>
    <section className="guide-card-grid" aria-label="Biology guides">
      {guides.map((guide, index) => <article className="guide-card panel" key={guide.slug}>
        <span className="guide-card-number">0{index + 1} · STUDENT GUIDE</span>
        <h2><Link href={`/guides/${guide.slug}`}>{guide.title}</Link></h2>
        <p>{guide.description}</p>
        <Link className="guide-card-link" href={`/guides/${guide.slug}`}>Read the guide <span aria-hidden="true">→</span></Link>
      </article>)}
    </section>
    <p className="guide-updated-note">Updated 8 December 2026. Update dates record site edits and do not imply independent expert review.</p>
  </main>;
}
