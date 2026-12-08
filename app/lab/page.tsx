"use client";

import { useState } from "react";

const stages: Record<string, string> = {
  design: "Define the research question, sample groups, biological replicates, and likely confounders before collecting data.",
  qc: "Inspect sequencing quality, adapter content, duplication, and technical artefacts before analysis.",
  quant: "Align reads to a reference or quantify them against a transcriptome to estimate transcript abundance.",
  counts: "Summarise read evidence in a gene-by-sample count matrix for downstream statistical analysis.",
  diff: "Use statistical models to estimate differences between groups while accounting for variability and multiple testing.",
  interpret: "Interpret robust findings in biological context, explain limitations, and seek independent validation."
};

export default function Lab() {
  const [stage, setStage] = useState("design");
  const [sequence, setSequence] = useState("");
  const [result, setResult] = useState("");

  function analyse() {
    const cleanSequence = sequence.toUpperCase().replace(/\s/g, "");
    if (!cleanSequence || !/^[ACGTU]+$/.test(cleanSequence)) {
      setResult("Enter a sequence containing only A, C, G, T, or U.");
      return;
    }
    const counts: Record<string, number> = { A: 0, C: 0, G: 0, T: 0, U: 0 };
    for (const base of cleanSequence) counts[base]++;
    setResult(`Length: ${cleanSequence.length} bases\n` + Object.entries(counts)
      .map(([base, count]) => `${base}: ${count} (${(100 * count / cleanSequence.length).toFixed(1)}%)`).join("\n"));
  }

  return <main className="lab-page">
    <div className="page-heading"><div><div className="eyebrow">LEARNING STUDIO</div><h2>Open Lab</h2>
      <p className="muted">Interactive tools for exploring research methods and sequence data.</p></div></div>
    <div className="notice safe">This is a virtual learning environment. It doesn’t provide pathogen handling or laboratory protocols. Real laboratory work requires appropriate training, risk assessment, and institutional biosafety oversight.</div>
    <div className="grid lab-grid">
      <section className="tile lab-workflow"><div className="eyebrow">RESEARCH METHODS</div><h3>RNA-seq workflow explorer</h3>
        <label htmlFor="workflow-stage">Choose a stage</label>
        <select id="workflow-stage" value={stage} onChange={(event) => setStage(event.target.value)}>
          <option value="design">Study design</option><option value="qc">Read quality control</option>
          <option value="quant">Alignment and quantification</option><option value="counts">Count matrix</option>
          <option value="diff">Differential expression</option><option value="interpret">Interpretation</option>
        </select>
        <p>{stages[stage]}</p>
      </section>
      <section className="tile lab-calculator"><div className="eyebrow">SEQUENCE TOOL</div><h3>Sequence composition calculator</h3>
        <p className="muted">Try a short, synthetic DNA or RNA sequence. Whitespace is ignored.</p>
        <label htmlFor="sequence-input">DNA or RNA sequence</label>
        <textarea id="sequence-input" value={sequence} onChange={(event) => setSequence(event.target.value)} maxLength={5000}
          placeholder="For example: AUGCUUACGGAU" />
        <button type="button" onClick={analyse}>Calculate composition</button>
        {result && <pre className="lab-result" role="status">{result}</pre>}
      </section>
      <section className="tile lab-concepts"><div className="eyebrow">MICROBIOLOGY CONCEPTS</div><h3>Culture media concepts</h3>
        <p>Compare the educational purposes of general-purpose, enriched, selective, and differential media.</p>
        <p className="muted">This overview stays at the concept level and doesn’t include preparation or incubation procedures.</p>
      </section>
    </div>
  </main>;
}
