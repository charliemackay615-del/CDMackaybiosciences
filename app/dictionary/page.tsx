"use client";

import { useMemo, useState } from "react";

type Source = { label: string; url: string };
type Entry = {
  name: string;
  kind: string;
  description: string;
  taxonomy: string;
  taxonomySource: Source;
  sources: Source[];
  note?: string;
  art: "virus" | "bacteria" | "fungus" | "parasite" | "disease";
};

const reviewedOn = "8 December 2026";
const ncbi = (id: string, label: string): Source => ({ label, url: `https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=${id}` });
const ictv: Source = { label: "ICTV current virus taxonomy", url: "https://ictv.global/taxonomy" };

const entries: Entry[] = [
  { name: "Influenza A virus", kind: "Virus", art: "virus", description: "Influenza A viruses infect people and many other animals. In people, they cause seasonal flu epidemics and are the only influenza viruses known to have caused flu pandemics.", taxonomy: "Riboviria › Orthornavirae › Negarnaviricota › Orthomyxoviridae › Alphainfluenzavirus › Alphainfluenzavirus influenzae", taxonomySource: { label: "ICTV species record", url: "https://ictv.global/taxonomy/taxondetails?ictv_id=ICTV19710226&taxnode_id=202403956" }, sources: [{ label: "CDC: Types of influenza viruses", url: "https://www.cdc.gov/flu/about/viruses-types.html" }], note: "ICTV species names classify viruses; common virus names such as influenza A are not themselves taxon names." },
  { name: "SARS-CoV-2", kind: "Virus", art: "virus", description: "SARS-CoV-2 is the virus that causes COVID-19. The virus name and the disease name refer to different things.", taxonomy: "Coronaviridae › Orthocoronavirinae › Betacoronavirus › Sarbecovirus › Betacoronavirus pandemicum", taxonomySource: { label: "ICTV taxon details", url: "https://ictv.global/taxonomy/taxondetails?taxnode_id=20181868" }, sources: [{ label: "WHO: Coronavirus disease (COVID-19)", url: "https://www.who.int/health-topics/coronavirus" }], note: "Taxonomic placement follows the current ICTV release; variant names are below the species level." },
  { name: "Human immunodeficiency virus type 1 (HIV-1)", kind: "Virus", art: "virus", description: "HIV infects cells of the immune system. Effective antiretroviral treatment can suppress the virus and help people with HIV live long, healthy lives.", taxonomy: "Retroviridae › Orthoretrovirinae › Lentivirus (HIV-1 group)", taxonomySource: { label: "ICTV current virus taxonomy", url: "https://ictv.global/taxonomy" }, sources: [{ label: "WHO: HIV and AIDS", url: "https://www.who.int/news-room/fact-sheets/detail/hiv-aids" }], note: "HIV-1 is a virus group designation; current ICTV taxonomy should be consulted for formal taxon names." },
  { name: "Norovirus", kind: "Virus", art: "virus", description: "Noroviruses are highly contagious viruses that cause acute gastroenteritis. Infection can happen repeatedly because there are many types.", taxonomy: "Caliciviridae › Norovirus (genus)", taxonomySource: ictv, sources: [{ label: "CDC: About norovirus", url: "https://www.cdc.gov/norovirus/about/" }, { label: "CDC Yellow Book: Norovirus", url: "https://www.cdc.gov/yellow-book/hcp/travel-associated-infections-diseases/norovirus.html" }] },
  { name: "Mycobacterium tuberculosis", kind: "Bacterium", art: "bacteria", description: "A bacterium in the Mycobacterium tuberculosis complex. It is the main cause of tuberculosis, an infectious disease that most often affects the lungs.", taxonomy: "Bacteria › Actinomycetota › Actinomycetia › Mycobacteriales › Mycobacteriaceae › Mycobacterium", taxonomySource: ncbi("1773", "NCBI Taxonomy: M. tuberculosis"), sources: [{ label: "WHO: Tuberculosis", url: "https://www.who.int/news-room/fact-sheets/detail/tuberculosis" }] },
  { name: "Escherichia coli", kind: "Bacterium", art: "bacteria", description: "E. coli is a diverse bacterial species found in people, animals, food, water, and the environment. Most strains are harmless; some can cause disease.", taxonomy: "Bacteria › Pseudomonadota › Gammaproteobacteria › Enterobacterales › Enterobacteriaceae › Escherichia", taxonomySource: ncbi("562", "NCBI Taxonomy: E. coli"), sources: [{ label: "CDC: About E. coli infection", url: "https://www.cdc.gov/ecoli/about/index.html" }] },
  { name: "Staphylococcus aureus", kind: "Bacterium", art: "bacteria", description: "S. aureus can live on the skin or in the nose without causing illness, but it can also cause infections. Some strains are resistant to particular antibiotics.", taxonomy: "Bacteria › Bacillota › Bacilli › Bacillales › Staphylococcaceae › Staphylococcus", taxonomySource: ncbi("1280", "NCBI Taxonomy: S. aureus"), sources: [{ label: "CDC: About MRSA", url: "https://www.cdc.gov/mrsa/about/index.html" }] },
  { name: "Salmonella enterica", kind: "Bacterium", art: "bacteria", description: "S. enterica includes many serotypes. Some cause salmonellosis, often following exposure to contaminated food, water, or infected animals.", taxonomy: "Bacteria › Pseudomonadota › Gammaproteobacteria › Enterobacterales › Enterobacteriaceae › Salmonella", taxonomySource: ncbi("28901", "NCBI Taxonomy: S. enterica"), sources: [{ label: "CDC: About Salmonella infection", url: "https://www.cdc.gov/salmonella/about/" }] },
  { name: "Streptococcus pyogenes", kind: "Bacterium", art: "bacteria", description: "Also called group A Streptococcus, this bacterium can cause illnesses ranging from common throat or skin infections to uncommon invasive disease.", taxonomy: "Bacteria › Bacillota › Bacilli › Lactobacillales › Streptococcaceae › Streptococcus", taxonomySource: ncbi("1314", "NCBI Taxonomy: S. pyogenes"), sources: [{ label: "CDC: Clinical considerations for group A strep", url: "https://www.cdc.gov/group-a-strep/hcp/clinical-guidance/" }] },
  { name: "Candida albicans", kind: "Fungus", art: "fungus", description: "C. albicans is a yeast that can live on the body without causing symptoms. Overgrowth can cause candidiasis; other Candida species can also cause disease.", taxonomy: "Eukaryota › Fungi › Ascomycota › Saccharomycetes › Saccharomycetales › Debaryomycetaceae › Candida", taxonomySource: ncbi("5476", "NCBI Taxonomy: C. albicans"), sources: [{ label: "CDC: Candidiasis basics", url: "https://www.cdc.gov/candidiasis/about/" }] },
  { name: "Plasmodium falciparum", kind: "Parasite", art: "parasite", description: "A single-celled parasite transmitted to people by infected female Anopheles mosquitoes. It is one of the Plasmodium species that can cause malaria and is associated with severe disease.", taxonomy: "Eukaryota › Apicomplexa › Aconoidasida › Haemosporida › Plasmodiidae › Plasmodium", taxonomySource: ncbi("5833", "NCBI Taxonomy: P. falciparum"), sources: [{ label: "WHO: Malaria", url: "https://www.who.int/news-room/fact-sheets/detail/malaria" }] },
  { name: "Plasmodium vivax", kind: "Parasite", art: "parasite", description: "A Plasmodium parasite transmitted by Anopheles mosquitoes. It causes malaria and can form dormant liver stages that may lead to relapse.", taxonomy: "Eukaryota › Apicomplexa › Aconoidasida › Haemosporida › Plasmodiidae › Plasmodium", taxonomySource: ncbi("5855", "NCBI Taxonomy: P. vivax"), sources: [{ label: "WHO: Malaria questions and answers", url: "https://www.who.int/news-room/questions-and-answers/item/malaria" }] },
  { name: "Giardia duodenalis", kind: "Parasite", art: "parasite", description: "A microscopic intestinal parasite that can cause giardiasis. It can spread through contaminated water, food, surfaces, or person-to-person contact.", taxonomy: "Eukaryota › Metamonada › Fornicata › Diplomonadida › Giardiidae › Giardia", taxonomySource: ncbi("5741", "NCBI Taxonomy: G. duodenalis"), sources: [{ label: "CDC: About Giardia infection", url: "https://www.cdc.gov/giardia/about/" }] },
  { name: "Taenia solium", kind: "Parasite", art: "parasite", description: "The pork tapeworm. Different life stages cause taeniasis or cysticercosis; infection of the central nervous system is called neurocysticercosis.", taxonomy: "Eukaryota › Animalia › Platyhelminthes › Cestoda › Cyclophyllidea › Taeniidae › Taenia", taxonomySource: ncbi("6204", "NCBI Taxonomy: T. solium"), sources: [{ label: "WHO: Taeniasis and cysticercosis", url: "https://www.who.int/en/news-room/fact-sheets/detail/taeniasis-cysticercosis/" }] },
  { name: "Malaria", kind: "Disease", art: "disease", description: "A preventable and treatable disease caused by Plasmodium parasites and transmitted mainly through bites from infected female Anopheles mosquitoes.", taxonomy: "Disease entry · caused by multiple Plasmodium species", taxonomySource: { label: "WHO malaria overview", url: "https://www.who.int/news-room/fact-sheets/detail/malaria" }, sources: [{ label: "WHO: Malaria", url: "https://www.who.int/news-room/fact-sheets/detail/malaria" }] },
  { name: "Tuberculosis (TB)", kind: "Disease", art: "disease", description: "An infectious disease caused by bacteria in the Mycobacterium tuberculosis complex. It most often affects the lungs, but can affect other parts of the body.", taxonomy: "Disease entry · usually caused by the Mycobacterium tuberculosis complex", taxonomySource: { label: "WHO tuberculosis overview", url: "https://www.who.int/news-room/fact-sheets/detail/tuberculosis" }, sources: [{ label: "WHO: Tuberculosis", url: "https://www.who.int/news-room/fact-sheets/detail/tuberculosis" }] },
  { name: "Candidiasis", kind: "Disease", art: "disease", description: "A group of infections caused by Candida yeasts. The body site and species influence the illness; C. albicans is one common cause.", taxonomy: "Disease entry · caused by Candida species", taxonomySource: { label: "CDC candidiasis overview", url: "https://www.cdc.gov/candidiasis/about/" }, sources: [{ label: "CDC: Candidiasis basics", url: "https://www.cdc.gov/candidiasis/about/" }] },
  { name: "Giardiasis", kind: "Disease", art: "disease", description: "An intestinal illness caused by Giardia parasites, most often Giardia duodenalis. Symptoms and severity vary.", taxonomy: "Disease entry · commonly associated with Giardia duodenalis", taxonomySource: { label: "CDC Giardia overview", url: "https://www.cdc.gov/giardia/about/" }, sources: [{ label: "CDC: About Giardia infection", url: "https://www.cdc.gov/giardia/about/" }] },
  { name: "Taeniasis and cysticercosis", kind: "Disease", art: "disease", description: "Taeniasis is intestinal infection with adult tapeworms. Cysticercosis results when Taenia solium larvae infect tissues; the two conditions involve different life stages.", taxonomy: "Disease entry · Taenia solium life-cycle stages", taxonomySource: { label: "WHO taeniasis and cysticercosis overview", url: "https://www.who.int/en/news-room/fact-sheets/detail/taeniasis-cysticercosis/" }, sources: [{ label: "WHO: Taeniasis and cysticercosis", url: "https://www.who.int/en/news-room/fact-sheets/detail/taeniasis-cysticercosis/" }] },
];

function Illustration({ type }: { type: Entry["art"] }) {
  const color: Record<Entry["art"], string> = { virus: "#8bcac7", bacteria: "#93b4df", fungus: "#d4aadd", parasite: "#efb775", disease: "#df9a88" };
  return <div className={`dictionary-art art-${type}`} aria-label={`Original schematic illustration for ${type}`} role="img">
    <svg viewBox="0 0 120 80" aria-hidden="true" focusable="false">
      {type === "virus" && <><circle cx="60" cy="40" r="22" fill={color[type]} opacity=".35" stroke={color[type]} strokeWidth="3"/>{Array.from({ length: 10 }, (_, i) => <g key={i} transform={`rotate(${i * 36} 60 40)`}><path d="M60 15v-8m0 0-4 5m4-5 4 5" stroke={color[type]} strokeWidth="3" strokeLinecap="round"/><circle cx="60" cy="34" r="3" fill={color[type]}/></g>)}</>}
      {type === "bacteria" && <><rect x="28" y="25" width="64" height="30" rx="15" fill={color[type]} opacity=".42" stroke={color[type]} strokeWidth="3"/><path d="M32 25 22 17m20 8-4-12m20 12 3-13m19 14 11-8M32 55l-8 10m25-10-2 12m24-12 6 11m9-11 11 7" stroke={color[type]} strokeWidth="2.4" strokeLinecap="round"/><circle cx="47" cy="39" r="3" fill={color[type]}/><circle cx="69" cy="44" r="3" fill={color[type]}/><circle cx="81" cy="34" r="2" fill={color[type]}/></>}
      {type === "fungus" && <><path d="M59 54V31m0 14 19-14m-19 19L42 38m17 3 1-19" fill="none" stroke={color[type]} strokeWidth="4" strokeLinecap="round"/><circle cx="60" cy="18" r="8" fill={color[type]} opacity=".65"/><circle cx="81" cy="29" r="7" fill={color[type]} opacity=".7"/><circle cx="39" cy="35" r="7" fill={color[type]} opacity=".7"/><circle cx="59" cy="61" r="9" fill={color[type]} opacity=".32" stroke={color[type]} strokeWidth="3"/></>}
      {type === "parasite" && <><path d="M24 45c12-25 22 25 35 0s23 25 37 0" fill="none" stroke={color[type]} strokeWidth="7" strokeLinecap="round"/><path d="M28 31c4 8 4 15 0 23m64-23c-4 8-4 15 0 23" stroke={color[type]} strokeWidth="2" opacity=".55"/></>}
      {type === "disease" && <><circle cx="60" cy="40" r="25" fill={color[type]} opacity=".2" stroke={color[type]} strokeWidth="3"/><path d="M60 25v19m0 10v1" stroke={color[type]} strokeWidth="5" strokeLinecap="round"/><path d="M28 40h-8m92 0h-8M60 8V4m0 72v-4" stroke={color[type]} strokeWidth="3" strokeLinecap="round" opacity=".65"/></>}
    </svg>
    <span>Original schematic · not to scale</span>
  </div>;
}

const kinds = ["All", "Virus", "Bacterium", "Fungus", "Parasite", "Disease"];

export default function Dictionary() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("All");
  const [sort, setSort] = useState("A–Z");
  const list = useMemo(() => entries
    .filter((entry) => (kind === "All" || entry.kind === kind) && `${entry.name} ${entry.kind} ${entry.description} ${entry.taxonomy}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => sort === "A–Z" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)), [query, kind, sort]);

  return <main className="dictionary-page">
    <div className="dictionary-intro">
      <div><div className="eyebrow">OPEN SCIENCE REFERENCE</div><h2>Biology &amp; disease dictionary</h2><p className="muted">Explore organisms, diseases and how scientists classify them.</p></div>
      <div className="dictionary-count"><strong>{entries.length}</strong><span>curated entries</span></div>
    </div>
    <div className="notice safe dictionary-disclaimer"><strong>Learning resource.</strong> Summaries are for education and are not medical advice. Sources and taxonomy are linked for checking; a qualified subject expert has not yet formally reviewed this collection.</div>
    <section className="panel dictionary-controls" aria-label="Dictionary filters">
      <div className="dictionary-search"><label htmlFor="dictionary-search">Search entries</label><input id="dictionary-search" type="search" placeholder="Search a name, group or taxonomy…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <div className="dictionary-sort"><label htmlFor="dictionary-sort">Sort</label><select id="dictionary-sort" value={sort} onChange={(event) => setSort(event.target.value)}><option>A–Z</option><option>Z–A</option></select></div>
      <div className="dictionary-filters" role="group" aria-label="Filter entries by group">{kinds.map((item) => <button key={item} type="button" className={`filter-chip${kind === item ? " active" : ""}`} aria-pressed={kind === item} onClick={() => setKind(item)}>{item}</button>)}</div>
    </section>
    <p className="dictionary-results" aria-live="polite">Showing <strong>{list.length}</strong> of {entries.length} entries</p>
    {list.length ? <div className="dictionary-grid">{list.map((entry) => <article className="panel dictionary-entry" key={entry.name}>
      <Illustration type={entry.art}/>
      <div className="dictionary-entry-body"><div className="dictionary-entry-meta"><span className={`kind-pill kind-${entry.art}`}>{entry.kind}</span><span className="review-pill"><span aria-hidden="true">✓</span> Sources checked</span></div>
        <h3>{entry.name}</h3><p>{entry.description}</p>
        <details><summary>Taxonomy, sources &amp; notes</summary><div className="entry-detail"><h4>Taxonomic placement</h4><p className="taxonomy-line">{entry.taxonomy}</p><a href={entry.taxonomySource.url} target="_blank" rel="noreferrer">{entry.taxonomySource.label} ↗</a>{entry.note && <p className="taxonomy-note">{entry.note}</p>}<h4>References</h4><ul>{entry.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a></li>)}</ul><div className="entry-updated">Source check date <time dateTime="2026-12-08">{reviewedOn}</time></div></div></details>
      </div>
    </article>)}</div> : <div className="panel dictionary-empty"><h3>No entries found</h3><p className="muted">Try a different search or choose another group.</p><button type="button" className="btn alt" onClick={() => { setQuery(""); setKind("All"); }}>Clear filters</button></div>}
    <section className="dictionary-about"><div><span className="eyebrow">ABOUT THE COLLECTION</span><h3>A growing, checked reference</h3><p>Each entry links to an authoritative health or taxonomy source. Taxonomy can change as scientific classifications are revised, so follow the linked record for the newest accepted name.</p></div><div className="dictionary-legend"><span><b className="legend-dot dot-blue"/>Taxonomy links</span><span><b className="legend-dot dot-teal"/>Health authority references</span><span><b className="legend-dot dot-gold"/>Site-created illustrations</span></div></section>
    <p className="dictionary-image-note">Illustrations are original decorative SVG artwork created for this site; they are schematic and not to scale. No third-party image is embedded.</p>
  </main>;
}
