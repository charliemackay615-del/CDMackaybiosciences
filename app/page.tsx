import Link from "next/link";
export default function Home() {
 return <main><section className="hero"><div className="eyebrow">AN OPEN SCIENCE LEARNING HUB</div>
  <h1>Explore biology.<br/>Understand the evidence.</h1>
  <p className="muted">A science-led platform for molecular biology, RNA sequencing concepts, microbiology, pathogens, diseases and parasites — with interactive educational tools and a moderated member community.</p>
  <Link className="btn" href="/register">Become a member</Link> <Link className="btn alt" href="/dictionary">Browse the dictionary</Link>
 </section>
 <div className="grid">
  <article className="tile"><div className="eyebrow">MOLECULAR BIOLOGY</div><h3>RNA sequencing studio</h3><p className="muted">Learn the stages of RNA-seq analysis using clear explanations and synthetic examples.</p><Link href="/lab">Explore the lab →</Link></article>
  <article className="tile"><div className="eyebrow">REFERENCE LIBRARY</div><h3>Biology dictionary</h3><p className="muted">Search definitions across viruses, diseases, pathogens and parasites.</p><Link href="/dictionary">Browse terms →</Link></article>
  <article className="tile"><div className="eyebrow">ASK A QUESTION</div><h3>Science assistant</h3><p className="muted">Explore chemistry, balance equations, understand bonds and get clear explanations across science.</p><Link href="/science-assistant">Ask the science assistant →</Link></article>
  <article className="tile"><div className="eyebrow">MEMBER COMMUNITY</div><h3>Discuss and collaborate</h3><p className="muted">Registered members can join moderated discussions and private conversations.</p><Link href="/register">Join the community →</Link></article>
 </div>
 <div className="notice safe">Public visitors can explore the open reference pages. Registration unlocks the interactive lab, member discussions, profiles and private messaging.</div>
 </main>;
}
