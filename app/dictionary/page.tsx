 "use client";
import {useMemo,useState} from "react";
const terms=[
["Influenza A virus","Virus","An enveloped RNA virus that infects the respiratory tract and causes seasonal influenza."],
["SARS-CoV-2","Virus","An enveloped coronavirus that causes COVID-19."],
["HIV","Virus","A retrovirus that targets cells of the immune system; untreated advanced infection can lead to AIDS."],
["Norovirus","Virus","A highly contagious virus and a major cause of acute gastroenteritis."],
["Malaria","Disease","A potentially serious disease caused by Plasmodium parasites and transmitted by infected Anopheles mosquitoes."],
["Tuberculosis","Disease","An infectious disease caused by bacteria in the Mycobacterium tuberculosis complex."],
["Escherichia coli","Pathogen","A diverse bacterial species; some strains cause gastrointestinal or extra-intestinal disease."],
["Staphylococcus aureus","Pathogen","A bacterium that may colonise skin or the nose and can cause infections."],
["Candida albicans","Pathogen","A yeast that can be part of normal microbiota but can cause opportunistic infection."],
["Plasmodium falciparum","Parasite","A protozoan parasite responsible for the most severe form of human malaria."],
["Giardia duodenalis","Parasite","A microscopic intestinal parasite that can cause giardiasis."],
["Taenia solium","Parasite","A tapeworm species associated with taeniasis and cysticercosis."]
];
export default function Dictionary(){const[q,setQ]=useState("");const[c,setC]=useState("All");const list=useMemo(()=>terms.filter(t=>(c==="All"||t[1]===c)&&t.join(" ").toLowerCase().includes(q.toLowerCase())),[q,c]);return <main><h2>Biology & disease dictionary</h2><p className="muted">Public starter reference. Educational summaries, not medical advice.</p><div className="panel"><input placeholder="Search the dictionary…" value={q} onChange={e=>setQ(e.target.value)}/><select value={c} onChange={e=>setC(e.target.value)}><option>All</option><option>Virus</option><option>Disease</option><option>Pathogen</option><option>Parasite</option></select></div><div className="grid">{list.map(t=><article className="tile" key={t[0]}><div className="eyebrow">{t[1]}</div><h3>{t[0]}</h3><p className="muted">{t[2]}</p></article>)}</div><div className="notice">This is a starter set, not a complete catalogue. A full reference needs expert-reviewed entries, citations, update dates, taxonomy and properly licensed images.</div></main>}
