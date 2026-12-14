"use client";

import { useEffect, useMemo, useState } from "react";

type Source = { label: string; url: string };
type Entry = {
  name: string;
  kind: string;
  description: string;
  taxonomy: string;
  taxonomySource: Source;
  sources: Source[];
  image?: { src: string; alt: string; credit: string; sourceUrl: string };
  note?: string;
  art: "virus" | "bacteria" | "fungus" | "parasite" | "disease" | "eukaryote";
};

const updatedOn = "14 December 2026";
const ncbi = (id: string, label: string): Source => ({ label, url: `https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=${id}` });
const ictv: Source = { label: "ICTV current virus taxonomy (MSL41)", url: "https://ictv.global/msl" };

const entries: Entry[] = [
  { name: "Influenza A virus", kind: "Virus", art: "virus", description: "Influenza A viruses infect people and many other animals. In people, they cause seasonal flu epidemics and are the only influenza viruses known to have caused flu pandemics.", taxonomy: "Riboviria › Orthornavirae › Negarnaviricota › Polyploviricotina › Insthoviricetes › Articulavirales › Orthomyxoviridae › Alphainfluenzavirus › Alphainfluenzavirus influenzae", taxonomySource: { label: "ICTV species record (MSL41)", url: "https://ictv.global/taxonomy/taxondetails?ictv_id=ICTV19710226&msl=MSL41" }, sources: [{ label: "CDC: Types of influenza viruses", url: "https://www.cdc.gov/flu/about/viruses-types.html" }], note: "Influenza A is a virus name; Alphainfluenzavirus influenzae is the current ICTV species name." },
  { name: "SARS-CoV-2", kind: "Virus", art: "virus", image: { src: "/dictionary-images/sars-cov-2.jpg", alt: "CDC electron micrograph of a SARS-CoV-2 particle, with prominent surface spikes.", credit: "CDC/ Cynthia S. Goldsmith and A. Tamin · PHIL 23640", sourceUrl: "https://wwwn.cdc.gov/phil/details.aspx?pid=23640" }, description: "SARS-CoV-2 is the virus that causes COVID-19. The virus name and the disease name refer to different things.", taxonomy: "Riboviria › Orthornavirae › Pisuviricota › Pisoniviricetes › Nidovirales › Cornidovirineae › Coronaviridae › Orthocoronavirinae › Betacoronavirus › Sarbecovirus › Betacoronavirus pandemicum", taxonomySource: { label: "ICTV species record (MSL41)", url: "https://ictv.global/taxonomy/taxondetails?taxnode_id=202501868&msl=MSL41" }, sources: [{ label: "WHO: Coronavirus disease (COVID-19)", url: "https://www.who.int/health-topics/coronavirus" }], note: "SARS-CoV-2 is the virus name; Betacoronavirus pandemicum is the current ICTV species name." },
  { name: "Human immunodeficiency virus type 1 (HIV-1)", kind: "Virus", art: "virus", description: "HIV infects cells of the immune system. Effective antiretroviral treatment can suppress the virus and help people with HIV live long, healthy lives.", taxonomy: "Retroviridae › Orthoretrovirinae › Lentivirus › Human immunodeficiency virus 1", taxonomySource: { label: "ICTV species record (MSL41)", url: "https://ictv.global/taxonomy/taxondetails?taxnode_id=202505030&msl=MSL41" }, sources: [{ label: "WHO: HIV and AIDS", url: "https://www.who.int/news-room/fact-sheets/detail/hiv-aids" }], note: "HIV-1 is the common virus name; Human immunodeficiency virus 1 is the current ICTV species name." },
  { name: "Norovirus", kind: "Virus", art: "virus", description: "Noroviruses are highly contagious viruses that cause acute gastroenteritis. Infection can happen repeatedly because there are many types.", taxonomy: "Caliciviridae › Norovirus (genus)", taxonomySource: ictv, sources: [{ label: "CDC: About norovirus", url: "https://www.cdc.gov/norovirus/about/" }, { label: "CDC Yellow Book: Norovirus", url: "https://www.cdc.gov/yellow-book/hcp/travel-associated-infections-diseases/norovirus.html" }] },
  { name: "Mycobacterium tuberculosis", kind: "Bacterium", art: "bacteria", description: "A bacterium in the Mycobacterium tuberculosis complex. It is the main cause of tuberculosis, an infectious disease that most often affects the lungs.", taxonomy: "Bacteria › Actinomycetota › Actinomycetia › Mycobacteriales › Mycobacteriaceae › Mycobacterium", taxonomySource: ncbi("1773", "NCBI Taxonomy: M. tuberculosis"), sources: [{ label: "WHO: Tuberculosis", url: "https://www.who.int/news-room/fact-sheets/detail/tuberculosis" }] },
  { name: "Escherichia coli", kind: "Bacterium", art: "bacteria", description: "E. coli is a diverse bacterial species found in people, animals, food, water, and the environment. Most strains are harmless; some can cause disease.", taxonomy: "Bacteria › Pseudomonadota › Gammaproteobacteria › Enterobacterales › Enterobacteriaceae › Escherichia", taxonomySource: ncbi("562", "NCBI Taxonomy: E. coli"), sources: [{ label: "CDC: About E. coli infection", url: "https://www.cdc.gov/ecoli/about/index.html" }] },
  { name: "Staphylococcus aureus", kind: "Bacterium", art: "bacteria", description: "S. aureus can live on the skin or in the nose without causing illness, but it can also cause infections. Some strains are resistant to particular antibiotics.", taxonomy: "Bacteria › Bacillota › Bacilli › Bacillales › Staphylococcaceae › Staphylococcus", taxonomySource: ncbi("1280", "NCBI Taxonomy: S. aureus"), sources: [{ label: "CDC: About MRSA", url: "https://www.cdc.gov/mrsa/about/index.html" }] },
  { name: "Salmonella enterica", kind: "Bacterium", art: "bacteria", description: "S. enterica includes many serotypes. Some cause salmonellosis, often following exposure to contaminated food, water, or infected animals.", taxonomy: "Bacteria › Pseudomonadota › Gammaproteobacteria › Enterobacterales › Enterobacteriaceae › Salmonella", taxonomySource: ncbi("28901", "NCBI Taxonomy: S. enterica"), sources: [{ label: "CDC: About Salmonella infection", url: "https://www.cdc.gov/salmonella/about/" }] },
  { name: "Streptococcus pyogenes", kind: "Bacterium", art: "bacteria", description: "Also called group A Streptococcus, this bacterium can cause illnesses ranging from common throat or skin infections to uncommon invasive disease.", taxonomy: "Bacteria › Bacillota › Bacilli › Lactobacillales › Streptococcaceae › Streptococcus", taxonomySource: ncbi("1314", "NCBI Taxonomy: S. pyogenes"), sources: [{ label: "CDC: Clinical considerations for group A strep", url: "https://www.cdc.gov/group-a-strep/hcp/clinical-guidance/" }] },
  { name: "Candida albicans", kind: "Fungus", art: "fungus", image: { src: "/dictionary-images/candida-albicans.jpg", alt: "CDC photomicrograph showing a Candida albicans yeast cell inside a white blood cell.", credit: "CDC/ Sherry A. Brinkman · PHIL 24027", sourceUrl: "https://wwwn.cdc.gov/phil/Details.aspx?pid=24027" }, description: "C. albicans is a yeast that can live on the body without causing symptoms. Overgrowth can cause candidiasis; other Candida species can also cause disease.", taxonomy: "Eukaryota › Fungi › Ascomycota › Saccharomycetes › Saccharomycetales › Debaryomycetaceae › Candida", taxonomySource: ncbi("5476", "NCBI Taxonomy: C. albicans"), sources: [{ label: "CDC: Candidiasis basics", url: "https://www.cdc.gov/candidiasis/about/" }] },
  { name: "Plasmodium falciparum", kind: "Parasite", art: "parasite", image: { src: "/dictionary-images/plasmodium-falciparum.jpg", alt: "CDC diagram showing the life-cycle stages of Plasmodium falciparum.", credit: "CDC/ G.H. Turner · PHIL 29451", sourceUrl: "https://wwwn.cdc.gov/phil/Details.aspx?pid=29451" }, description: "A single-celled parasite transmitted to people by infected female Anopheles mosquitoes. It is one of the Plasmodium species that can cause malaria and is associated with severe disease.", taxonomy: "Eukaryota › Apicomplexa › Aconoidasida › Haemosporida › Plasmodiidae › Plasmodium", taxonomySource: ncbi("5833", "NCBI Taxonomy: P. falciparum"), sources: [{ label: "WHO: Malaria", url: "https://www.who.int/news-room/fact-sheets/detail/malaria" }] },
  { name: "Plasmodium vivax", kind: "Parasite", art: "parasite", description: "A Plasmodium parasite transmitted by Anopheles mosquitoes. It causes malaria and can form dormant liver stages that may lead to relapse.", taxonomy: "Eukaryota › Apicomplexa › Aconoidasida › Haemosporida › Plasmodiidae › Plasmodium", taxonomySource: ncbi("5855", "NCBI Taxonomy: P. vivax"), sources: [{ label: "WHO: Malaria questions and answers", url: "https://www.who.int/news-room/questions-and-answers/item/malaria" }] },
  { name: "Giardia duodenalis", kind: "Parasite", art: "parasite", image: { src: "/dictionary-images/giardia.jpg", alt: "CDC photomicrograph of a Giardia trophozoite, a single-celled intestinal parasite.", credit: "CDC/ Dr. Mae Melvin · PHIL 3904", sourceUrl: "https://wwwn.cdc.gov/phil/Details.aspx?pid=3904" }, description: "A microscopic intestinal parasite that can cause giardiasis. It can spread through contaminated water, food, surfaces, or person-to-person contact.", taxonomy: "Eukaryota › Metamonada › Fornicata › Diplomonadida › Giardiidae › Giardia", taxonomySource: ncbi("5741", "NCBI Taxonomy: G. duodenalis"), sources: [{ label: "CDC: About Giardia infection", url: "https://www.cdc.gov/giardia/about/" }] },
  { name: "Taenia solium", kind: "Parasite", art: "parasite", description: "The pork tapeworm. Different life stages cause taeniasis or cysticercosis; infection of the central nervous system is called neurocysticercosis.", taxonomy: "Eukaryota › Animalia › Platyhelminthes › Cestoda › Cyclophyllidea › Taeniidae › Taenia", taxonomySource: ncbi("6204", "NCBI Taxonomy: T. solium"), sources: [{ label: "WHO: Taeniasis and cysticercosis", url: "https://www.who.int/en/news-room/fact-sheets/detail/taeniasis-cysticercosis/" }] },
  { name: "Entamoeba histolytica", kind: "Parasite", art: "parasite", image: { src: "/dictionary-images/entamoeba-histolytica.jpg", alt: "CDC trichrome-stained photomicrograph of an Entamoeba histolytica trophozoite.", credit: "CDC/ DPDx - Melanie Moser · PHIL 7830", sourceUrl: "https://wwwn.cdc.gov/phil/Details.aspx?pid=7830" }, description: "A single-celled amoeba that can cause intestinal or extraintestinal amebiasis; other Entamoeba species do not cause the same disease.", taxonomy: "Eukaryota › Amoebozoa › Archamoebae › Entamoebida › Entamoebidae › Entamoeba", taxonomySource: ncbi("5759", "NCBI Taxonomy: E. histolytica"), sources: [{ label: "CDC DPDx: Amebiasis", url: "https://www.cdc.gov/dpdx/amebiasis/" }] },
  { name: "Trypanosoma brucei", kind: "Parasite", art: "parasite", image: { src: "/dictionary-images/trypanosoma-brucei.jpg", alt: "CDC Giemsa-stained blood photomicrograph showing a Trypanosoma brucei parasite.", credit: "CDC/ Blaine Mathison · PHIL 11820", sourceUrl: "https://wwwn.cdc.gov/phil/Details.aspx?pid=11820" }, description: "A protozoan parasite. Two subspecies, T. b. gambiense and T. b. rhodesiense, cause human African trypanosomiasis; other forms infect animals.", taxonomy: "Eukaryota › Euglenozoa › Kinetoplastida › Trypanosomatidae › Trypanosoma", taxonomySource: ncbi("5691", "NCBI Taxonomy: T. brucei"), sources: [{ label: "WHO: Human African trypanosomiasis", url: "https://www.who.int/news-room/fact-sheets/detail/trypanosomiasis-human-african-%28sleeping-sickness%29" }] },
  { name: "Malaria", kind: "Disease", art: "disease", image: { src: "/dictionary-images/plasmodium-falciparum.jpg", alt: "CDC diagram of Plasmodium falciparum life-cycle stages, one cause of malaria.", credit: "CDC/ G.H. Turner · PHIL 29451", sourceUrl: "https://wwwn.cdc.gov/phil/Details.aspx?pid=29451" }, description: "A preventable and treatable disease caused by Plasmodium parasites and transmitted mainly through bites from infected female Anopheles mosquitoes.", taxonomy: "Disease entry · caused by multiple Plasmodium species", taxonomySource: { label: "WHO malaria overview", url: "https://www.who.int/news-room/fact-sheets/detail/malaria" }, sources: [{ label: "WHO: Malaria", url: "https://www.who.int/news-room/fact-sheets/detail/malaria" }] },
  { name: "COVID-19", kind: "Disease", art: "disease", image: { src: "/dictionary-images/sars-cov-2.jpg", alt: "CDC electron micrograph of SARS-CoV-2, the virus that causes COVID-19.", credit: "CDC/ Cynthia S. Goldsmith and A. Tamin · PHIL 23640", sourceUrl: "https://wwwn.cdc.gov/phil/details.aspx?pid=23640" }, description: "A respiratory infectious disease caused by SARS-CoV-2. The virus can spread through infectious respiratory particles.", taxonomy: "Disease entry · caused by SARS-CoV-2", taxonomySource: { label: "WHO: Coronavirus disease (COVID-19)", url: "https://www.who.int/news-room/fact-sheets/detail/coronavirus-disease-%28covid-19%29" }, sources: [{ label: "CDC: About COVID-19", url: "https://www.cdc.gov/covid/about/index.html" }] },
  { name: "Amebiasis", kind: "Disease", art: "disease", image: { src: "/dictionary-images/entamoeba-histolytica.jpg", alt: "CDC photomicrograph of Entamoeba histolytica, which can cause amebiasis.", credit: "CDC/ DPDx - Melanie Moser · PHIL 7830", sourceUrl: "https://wwwn.cdc.gov/phil/Details.aspx?pid=7830" }, description: "An infection caused by Entamoeba histolytica. Many infected people do not become ill; disease can affect the intestine and, less often, other organs.", taxonomy: "Disease entry · caused by Entamoeba histolytica", taxonomySource: { label: "CDC: Amebiasis", url: "https://www.cdc.gov/amebiasis/about/" }, sources: [{ label: "CDC DPDx: Amebiasis", url: "https://www.cdc.gov/dpdx/amebiasis/" }] },
  { name: "Human African trypanosomiasis", kind: "Disease", art: "disease", image: { src: "/dictionary-images/trypanosoma-brucei.jpg", alt: "CDC blood smear image of Trypanosoma brucei, the parasite behind human African trypanosomiasis.", credit: "CDC/ Blaine Mathison · PHIL 11820", sourceUrl: "https://wwwn.cdc.gov/phil/Details.aspx?pid=11820" }, description: "Also called sleeping sickness, this vector-borne disease is caused by Trypanosoma brucei subspecies and transmitted by tsetse flies.", taxonomy: "Disease entry · caused by T. b. gambiense or T. b. rhodesiense", taxonomySource: { label: "WHO: Human African trypanosomiasis", url: "https://www.who.int/news-room/fact-sheets/detail/trypanosomiasis-human-african-%28sleeping-sickness%29" }, sources: [{ label: "CDC: About sleeping sickness", url: "https://www.cdc.gov/sleeping-sickness/about/index.html" }] },
  { name: "Tuberculosis (TB)", kind: "Disease", art: "disease", description: "An infectious disease caused by bacteria in the Mycobacterium tuberculosis complex. It most often affects the lungs, but can affect other parts of the body.", taxonomy: "Disease entry · usually caused by the Mycobacterium tuberculosis complex", taxonomySource: { label: "WHO tuberculosis overview", url: "https://www.who.int/news-room/fact-sheets/detail/tuberculosis" }, sources: [{ label: "WHO: Tuberculosis", url: "https://www.who.int/news-room/fact-sheets/detail/tuberculosis" }] },
  { name: "Candidiasis", kind: "Disease", art: "disease", image: { src: "/dictionary-images/candida-albicans.jpg", alt: "CDC photomicrograph showing Candida albicans inside a white blood cell.", credit: "CDC/ Sherry A. Brinkman · PHIL 24027", sourceUrl: "https://wwwn.cdc.gov/phil/Details.aspx?pid=24027" }, description: "A group of infections caused by Candida yeasts. The body site and species influence the illness; C. albicans is one common cause.", taxonomy: "Disease entry · caused by Candida species", taxonomySource: { label: "CDC candidiasis overview", url: "https://www.cdc.gov/candidiasis/about/" }, sources: [{ label: "CDC: Candidiasis basics", url: "https://www.cdc.gov/candidiasis/about/" }] },
  { name: "Giardiasis", kind: "Disease", art: "disease", image: { src: "/dictionary-images/giardia.jpg", alt: "CDC photomicrograph of Giardia, which causes giardiasis.", credit: "CDC/ Dr. Mae Melvin · PHIL 3904", sourceUrl: "https://wwwn.cdc.gov/phil/Details.aspx?pid=3904" }, description: "An intestinal illness caused by Giardia parasites, most often Giardia duodenalis. Symptoms and severity vary.", taxonomy: "Disease entry · commonly associated with Giardia duodenalis", taxonomySource: { label: "CDC Giardia overview", url: "https://www.cdc.gov/giardia/about/" }, sources: [{ label: "CDC: About Giardia infection", url: "https://www.cdc.gov/giardia/about/" }] },
  { name: "Taeniasis and cysticercosis", kind: "Disease", art: "disease", description: "Taeniasis is intestinal infection with adult tapeworms. Cysticercosis results when Taenia solium larvae infect tissues; the two conditions involve different life stages.", taxonomy: "Disease entry · Taenia solium life-cycle stages", taxonomySource: { label: "WHO taeniasis and cysticercosis overview", url: "https://www.who.int/en/news-room/fact-sheets/detail/taeniasis-cysticercosis/" }, sources: [{ label: "WHO: Taeniasis and cysticercosis", url: "https://www.who.int/en/news-room/fact-sheets/detail/taeniasis-cysticercosis/" }] },
];

function Illustration({ type }: { type: Entry["art"] }) {
  const color: Record<Entry["art"], string> = { virus: "#8bcac7", bacteria: "#93b4df", fungus: "#d4aadd", parasite: "#efb775", disease: "#df9a88", eukaryote: "#a5c48a" };
  return <div className={`dictionary-art art-${type}`} aria-label={`Original schematic illustration for ${type}`} role="img">
    <svg viewBox="0 0 120 80" aria-hidden="true" focusable="false">
      {type === "virus" && <><circle cx="60" cy="40" r="22" fill={color[type]} opacity=".35" stroke={color[type]} strokeWidth="3"/>{Array.from({ length: 10 }, (_, i) => <g key={i} transform={`rotate(${i * 36} 60 40)`}><path d="M60 15v-8m0 0-4 5m4-5 4 5" stroke={color[type]} strokeWidth="3" strokeLinecap="round"/><circle cx="60" cy="34" r="3" fill={color[type]}/></g>)}</>}
      {type === "bacteria" && <><rect x="28" y="25" width="64" height="30" rx="15" fill={color[type]} opacity=".42" stroke={color[type]} strokeWidth="3"/><path d="M32 25 22 17m20 8-4-12m20 12 3-13m19 14 11-8M32 55l-8 10m25-10-2 12m24-12 6 11m9-11 11 7" stroke={color[type]} strokeWidth="2.4" strokeLinecap="round"/><circle cx="47" cy="39" r="3" fill={color[type]}/><circle cx="69" cy="44" r="3" fill={color[type]}/><circle cx="81" cy="34" r="2" fill={color[type]}/></>}
      {type === "fungus" && <><path d="M59 54V31m0 14 19-14m-19 19L42 38m17 3 1-19" fill="none" stroke={color[type]} strokeWidth="4" strokeLinecap="round"/><circle cx="60" cy="18" r="8" fill={color[type]} opacity=".65"/><circle cx="81" cy="29" r="7" fill={color[type]} opacity=".7"/><circle cx="39" cy="35" r="7" fill={color[type]} opacity=".7"/><circle cx="59" cy="61" r="9" fill={color[type]} opacity=".32" stroke={color[type]} strokeWidth="3"/></>}
      {type === "parasite" && <><path d="M24 45c12-25 22 25 35 0s23 25 37 0" fill="none" stroke={color[type]} strokeWidth="7" strokeLinecap="round"/><path d="M28 31c4 8 4 15 0 23m64-23c-4 8-4 15 0 23" stroke={color[type]} strokeWidth="2" opacity=".55"/></>}
      {type === "disease" && <><circle cx="60" cy="40" r="25" fill={color[type]} opacity=".2" stroke={color[type]} strokeWidth="3"/><path d="M60 25v19m0 10v1" stroke={color[type]} strokeWidth="5" strokeLinecap="round"/><path d="M28 40h-8m92 0h-8M60 8V4m0 72v-4" stroke={color[type]} strokeWidth="3" strokeLinecap="round" opacity=".65"/></>}
      {type === "eukaryote" && <><ellipse cx="60" cy="40" rx="36" ry="24" fill={color[type]} opacity=".2" stroke={color[type]} strokeWidth="3"/><circle cx="56" cy="39" r="10" fill={color[type]} opacity=".65"/><circle cx="82" cy="34" r="4" fill={color[type]}/><path d="M31 40c5-5 8-5 12 0m33 13c5-4 8-4 12 0" fill="none" stroke={color[type]} strokeWidth="3" strokeLinecap="round"/></>}
    </svg>
    <span>Original schematic · not to scale</span>
  </div>;
}

type CatalogRecord = {
  id: string;
  name: string;
  kind: string;
  rank?: string;
  taxonomy?: string;
  source: string;
  genome?: string;
  host?: string;
  virusName?: string;
  abbreviation?: string;
  accession?: string;
  accessionSource?: string;
  genomeCoverage?: string;
  definition?: string;
  orphaCode?: string;
  orphaKind?: string;
  gardId?: string;
  gardSource?: string;
  synonyms?: string[];
};

const groups = [
  { label: "Featured", value: "Featured", count: entries.length },
  { label: "Viruses", value: "Virus", count: 17554 },
  { label: "Bacteria", value: "Bacterium", count: 300 },
  { label: "Archaea", value: "Archaea", count: 180 },
  { label: "Eukaryotes", value: "Eukaryote", count: 272 },
  { label: "Fungi", value: "Fungus", count: 300 },
  { label: "Parasites", value: "Parasite", count: 406 },
  { label: "Diseases", value: "Disease", count: entries.filter((entry) => entry.kind === "Disease").length },
  { label: "Rare diseases", value: "Rare disease", count: 19393 },
];

const catalogueFiles: Record<string, string> = {
  Virus: "/catalogue/ictv-species.json",
  Bacterium: "/catalogue/ncbi-bacterium.json",
  Archaea: "/catalogue/ncbi-archaea.json",
  Eukaryote: "/catalogue/ncbi-eukaryote.json",
  Fungus: "/catalogue/ncbi-fungus.json",
  Parasite: "/catalogue/ncbi-parasite.json",
  "Rare disease": "/catalogue/rare-diseases.json",
};

const pageSize = 24;

function illustrationType(kind: string): Entry["art"] {
  if (kind === "Virus") return "virus";
  if (kind === "Bacterium") return "bacteria";
  if (kind === "Fungus") return "fungus";
  if (kind === "Parasite") return "parasite";
  if (kind === "Eukaryote") return "eukaryote";
  return "disease";
}

function EntryVisual({ entry }: { entry: Entry }) {
  if (!entry.image) return <Illustration type={entry.art} />;
  return <figure className="dictionary-art dictionary-photo">
    <img src={entry.image.src} alt={entry.image.alt} loading="lazy" />
    <figcaption>{entry.image.credit} · <a href={entry.image.sourceUrl} target="_blank" rel="noreferrer">Image record ↗</a></figcaption>
  </figure>;
}

export default function Dictionary() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("Featured");
  const [sort, setSort] = useState("A–Z");
  const [page, setPage] = useState(1);
  const [catalogues, setCatalogues] = useState<Record<string, CatalogRecord[]>>({});
  const [loadingGroup, setLoadingGroup] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const file = catalogueFiles[kind];
    if (!file || catalogues[kind]) { setLoadingGroup(""); return; }
    let active = true;
    setLoadingGroup(kind);
    setLoadError("");
    fetch(file).then((response) => {
      if (!response.ok) throw new Error("Catalogue could not be loaded");
      return response.json() as Promise<CatalogRecord[]>;
    }).then((records) => {
      if (active) setCatalogues((current) => ({ ...current, [kind]: records }));
    }).catch(() => {
      if (active) setLoadError("This catalogue could not be loaded. Check your connection and try again.");
    }).finally(() => {
      if (active) setLoadingGroup("");
    });
    return () => { active = false; };
  }, [kind, catalogues]);

  useEffect(() => { setPage(1); }, [kind, query, sort]);

  const allRecords = useMemo(() => {
    let featured: Entry[];
    if (kind === "Featured") featured = entries;
    else if (kind === "Eukaryote") featured = entries.filter((entry) => entry.kind === "Fungus" || entry.kind === "Parasite");
    else featured = entries.filter((entry) => entry.kind === kind);

    const featuredNames = new Set(featured.map((entry) => entry.name.toLocaleLowerCase()));
    const indexed = catalogues[kind] || [];
    return [...featured, ...indexed.filter((record) => !featuredNames.has(record.name.toLocaleLowerCase()))];
  }, [catalogues, kind]);

  const list = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return allRecords.filter((record) => {
      const details = "art" in record
        ? `${record.name} ${record.kind} ${record.description} ${record.taxonomy} ${record.note || ""}`
        : `${record.name} ${record.kind} ${record.id} ${record.gardId || ""} ${record.orphaCode || ""} ${record.definition || ""} ${record.orphaKind || ""} ${record.taxonomy || ""} ${record.genome || ""} ${record.host || ""} ${record.virusName || ""} ${record.abbreviation || ""} ${(record.synonyms || []).join(" ")}`;
      return details.toLowerCase().includes(needle);
    }).sort((a, b) => sort === "A–Z" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name));
  }, [allRecords, query, sort]);

  const pageCount = Math.max(1, Math.ceil(list.length / pageSize));
  const shown = list.slice((page - 1) * pageSize, page * pageSize);
  const retryCatalogue = () => {
    setLoadError("");
    setCatalogues((current) => { const next = { ...current }; delete next[kind]; return next; });
  };

  return <main className="dictionary-page">
    <div className="dictionary-intro">
      <div><div className="eyebrow">OPEN SCIENCE REFERENCE</div><h2>Biology &amp; disease catalogue</h2><p className="muted">Search organism taxonomy, pathogen facts, disease references and rare-disease names.</p></div>
      <div className="dictionary-count"><strong>38,000+</strong><span>indexed records</span></div>
    </div>
    <div className="notice safe dictionary-disclaimer"><strong>Learning resource.</strong> Summaries are for education and are not medical advice. Imported records link to their source databases; NCBI groups are selected samples of named species, not complete inventories. The rare-disease index combines NIH GARD and Orphanet terms, but neither source claims to capture every recognized condition. A qualified subject expert has not formally reviewed this collection.</div>
    <section className="panel dictionary-controls" aria-label="Dictionary filters">
      <div className="dictionary-search"><label htmlFor="dictionary-search">Search entries, synonyms or taxonomy</label><input id="dictionary-search" type="search" placeholder="Search an organism, disease, synonym or taxon ID…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <div className="dictionary-sort"><label htmlFor="dictionary-sort">Sort</label><select id="dictionary-sort" value={sort} onChange={(event) => setSort(event.target.value)}><option>A–Z</option><option>Z–A</option></select></div>
      <div className="dictionary-filters" role="group" aria-label="Browse a catalogue group">{groups.map((item) => <button key={item.value} type="button" className={`filter-chip${kind === item.value ? " active" : ""}`} aria-pressed={kind === item.value} onClick={() => { setKind(item.value); setLoadError(""); }}>{item.label} <span>({item.count.toLocaleString()})</span></button>)}</div>
    </section>
    <p className="dictionary-results" aria-live="polite">{loadingGroup === kind ? "Loading catalogue…" : <>Showing <strong>{list.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, list.length)}</strong> of {list.length.toLocaleString()} {kind === "Featured" ? "featured entries" : `${kind.toLowerCase()} records`}</>}</p>
    {loadError && <div className="notice" role="alert">{loadError} <button type="button" className="text-link" onClick={retryCatalogue}>Retry</button></div>}
    {loadingGroup === kind && <div className="panel feed-empty" role="status">Loading the {kind.toLowerCase()} catalogue…</div>}
    {!loadingGroup && !loadError && shown.length > 0 && <div className="dictionary-grid">{shown.map((record) => "art" in record
      ? <article className="panel dictionary-entry" key={`featured-${record.name}`}>
          <EntryVisual entry={record} />
          <div className="dictionary-entry-body"><div className="dictionary-entry-meta"><span className={`kind-pill kind-${record.art}`}>{record.kind}</span><span className="review-pill"><span aria-hidden="true">↗</span> References linked</span></div>
            <h3>{record.name}</h3><p>{record.description}</p>
            <details><summary>Taxonomy, sources &amp; notes</summary><div className="entry-detail"><h4>Taxonomic placement</h4><p className="taxonomy-line">{record.taxonomy}</p><a href={record.taxonomySource.url} target="_blank" rel="noreferrer">{record.taxonomySource.label} ↗</a>{record.note && <p className="taxonomy-note">{record.note}</p>}<h4>References</h4><ul>{record.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a></li>)}</ul><div className="entry-updated">Entry updated <time dateTime="2026-12-14">{updatedOn}</time></div></div></details>
          </div>
        </article>
      : <article className="panel dictionary-entry" key={`${record.kind}-${record.id}`}>
          <Illustration type={illustrationType(record.kind)} />
          <div className="dictionary-entry-body"><div className="dictionary-entry-meta"><span className={`kind-pill kind-${illustrationType(record.kind)}`}>{record.kind}</span><span className="review-pill">{record.id}</span></div>
            <h3>{record.name}</h3>
            {record.synonyms ? <><p>{record.definition ? `${record.definition.slice(0, 420).trimEnd()}${record.definition.length > 420 ? "…" : ""}` : "Rare-disease index record. Follow the source links for the available summary, causes and further resources."}</p>{record.orphaKind && <p className="taxonomy-note">Orphanet entry type: {record.orphaKind}</p>}{record.synonyms.length > 0 && <p className="taxonomy-note">Also listed as: {record.synonyms.slice(0, 3).join("; ")}{record.synonyms.length > 3 ? " …" : ""}</p>}</> : <><p>{record.kind === "Virus" ? "Official ICTV virus species taxonomy." : `${record.rank || "Species"} record in the ${record.kind} catalogue.`} Follow the linked source for the current taxonomic record.</p>{record.virusName && <p className="taxonomy-note">Exemplar: {record.virusName}{record.abbreviation ? ` (${record.abbreviation})` : ""}</p>}{record.host && <p className="taxonomy-note">Exemplar host source: {record.host}</p>}{record.genome && <p className="taxonomy-note">Genome: {record.genome}{record.genomeCoverage ? ` · ${record.genomeCoverage}` : ""}</p>}<p className="taxonomy-line">{record.taxonomy}</p></>}
            <details><summary>{record.synonyms ? "Definition, names and sources" : "Taxonomy and source"}</summary><div className="entry-detail">{record.synonyms ? <>{record.definition && <><h4>Orphanet definition</h4><p>{record.definition}</p></>}<h4>Other names</h4>{record.synonyms.length ? <ul>{record.synonyms.map((synonym) => <li key={synonym}>{synonym}</li>)}</ul> : <p>No alternate names were listed.</p>}</> : <><h4>Taxonomic placement</h4><p className="taxonomy-line">{record.taxonomy}</p>{record.accessionSource && <p><a href={record.accessionSource} target="_blank" rel="noreferrer">Open exemplar genome in NCBI Nucleotide ↗</a></p>}</>}<a href={record.source} target="_blank" rel="noreferrer">{record.synonyms ? record.orphaCode ? "Open Orphanet profile" : "Open NIH GARD record" : record.kind === "Virus" ? "Open ICTV taxon record" : "Open NCBI Taxonomy record"} ↗</a>{record.gardSource && <p><a href={record.gardSource} target="_blank" rel="noreferrer">Open NIH GARD record · {record.gardId} ↗</a></p>}</div></details>
          </div>
        </article>)}</div>}
    {!loadingGroup && !loadError && shown.length === 0 && <div className="panel dictionary-empty"><h3>No entries found</h3><p className="muted">Try a different search or choose another group.</p><button type="button" className="btn alt" onClick={() => { setQuery(""); setKind("Featured"); }}>Clear filters</button></div>}
    {list.length > pageSize && <nav className="dictionary-pagination" aria-label="Dictionary pages"><button type="button" className="btn alt" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button><span>Page {page} of {pageCount}</span><button type="button" className="btn alt" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>Next</button></nav>}
    <section className="dictionary-about"><div><span className="eyebrow">ABOUT THE CATALOGUE</span><h3>Large, linked source catalogues</h3><p>Virus species use the current ICTV Master Species List. The bacterial, archaeal, eukaryote, fungal and parasite groups are searchable samples from NCBI Taxonomy. The rare-disease index combines 15,512 GARD-listed records and the 2026 Orphanet nomenclature, which supplies definitions for many entries, with links back to both sources. Orphanet includes clinical groups and subtypes as well as individual disorders. Disease facts in featured entries link to CDC or WHO.</p><p><a href="https://www.orpha.net/en/disease" target="_blank" rel="noreferrer">Search Orphanet’s rare-disease nomenclature ↗</a></p><p className="catalogue-safety"><strong>Laboratory work:</strong> This public reference does not provide culturing protocols for disease-causing organisms. Practical work requires organism-specific risk assessment, approved containment, trained supervision and institutional protocols. Use only institution-approved nonpathogenic teaching organisms for classroom demonstrations.</p></div><div className="dictionary-legend"><span><b className="legend-dot dot-blue"/>Taxonomy and database records</span><span><b className="legend-dot dot-teal"/>Health authority references</span><span><b className="legend-dot dot-gold"/>CDC PHIL images with credits</span></div></section>
    <p className="dictionary-image-note">Snapshot date: {updatedOn}. ICTV MSL41 provides 17,554 virus species. The NCBI samples contain 300 bacteria, 180 archaea, 272 eukaryotes, 300 fungi and 406 parasite species; these are selected named species, not complete inventories. The rare-disease index merges 15,512 GARD records with Orphanet’s 2026 nomenclature; it is broad but not a guarantee that every condition used worldwide is listed. NCBI cautions that its taxonomy is not an authoritative nomenclature source. CDC PHIL images are public domain and credited to CDC and the named contributors.</p>
  </main>;
}
