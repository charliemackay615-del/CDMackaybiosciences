"use client";

import { useState } from "react";

const workflow = [
  { id: "design", title: "Study design", text: "Start with a focused question, define comparison groups, plan biological replicates, and identify likely confounders.", output: "A study plan that states the comparison and the source of variation." },
  { id: "qc", title: "Read quality control", text: "Check whether sequence reads are usable and look for technical patterns that could distort later analysis.", output: "A quality summary with issues to investigate before quantification." },
  { id: "quant", title: "Alignment and quantification", text: "Relate reads to a reference or transcript set and estimate how much evidence supports each feature.", output: "A set of abundance estimates for each sample." },
  { id: "counts", title: "Count matrix", text: "Arrange evidence into a feature-by-sample matrix and confirm that sample labels match the study plan.", output: "A count matrix ready for a statistical model." },
  { id: "diff", title: "Differential expression", text: "Estimate group differences while accounting for variation and correcting for many simultaneous comparisons.", output: "A ranked results table with effect sizes and adjusted evidence." },
  { id: "interpret", title: "Interpretation", text: "Read robust findings in biological context, explain limitations, and look for independent supporting evidence.", output: "A cautious conclusion that separates evidence from speculation." },
] as const;

const cultureScenarios = {
  growth: {
    label: "Growth then plateau",
    values: [12, 20, 34, 52, 68, 79, 84],
    result: "The fictional population increases and then levels off. In this simplified model, limited resources eventually restrict further growth.",
  },
  limited: {
    label: "Slower growth",
    values: [12, 17, 23, 28, 31, 33, 34],
    result: "The fictional population rises more slowly and reaches a lower plateau. The model illustrates how constraints can change a growth pattern.",
  },
  inhibited: {
    label: "No increase",
    values: [12, 12, 12, 12, 12, 12, 12],
    result: "The model shows no increase in the relative population index. This outcome alone cannot identify a cause.",
  },
  none: {
    label: "No viable starter",
    values: [0, 0, 0, 0, 0, 0, 0],
    result: "With no viable starting population in this fictional scenario, the model stays at zero. Real observations require qualified interpretation and approved controls.",
  },
} as const;

type Scenario = keyof typeof cultureScenarios;

export default function Lab() {
  const [stageIndex, setStageIndex] = useState(0);
  const [sequence, setSequence] = useState("");
  const [sequenceResult, setSequenceResult] = useState("");
  const [scenario, setScenario] = useState<Scenario>("growth");
  const [hasRun, setHasRun] = useState(false);

  const selectedStage = workflow[stageIndex];
  const growth = cultureScenarios[scenario];
  const maxValue = Math.max(...growth.values, 1);
  const chartPoints = growth.values.map((value, index) => ({ index, value }));

  function analyseSequence() {
    const clean = sequence.toUpperCase().replace(/\s/g, "");
    if (!clean || !/^[ACGTU]+$/.test(clean)) {
      setSequenceResult("Enter a non-empty sequence using A, C, G, T, or U only.");
      return;
    }
    if (clean.includes("T") && clean.includes("U")) {
      setSequenceResult("Use either T for DNA or U for RNA in one sequence, not both.");
      return;
    }
    const counts: Record<string, number> = { A: 0, C: 0, G: 0, T: 0, U: 0 };
    for (const base of clean) counts[base]++;
    const gc = counts.C + counts.G;
    const type = clean.includes("U") ? "RNA-like alphabet" : "DNA-like alphabet";
    setSequenceResult(`${type}\nLength: ${clean.length} bases\nGC content: ${(100 * gc / clean.length).toFixed(1)}%\n` +
      ["A", "C", "G", clean.includes("U") ? "U" : "T"].map((base) => `${base}: ${counts[base]} (${(100 * counts[base] / clean.length).toFixed(1)}%)`).join("\n"));
  }

  function clearSequence() {
    setSequence("");
    setSequenceResult("");
  }

  return <main className="lab-page">
    <div className="page-heading"><div><div className="eyebrow">LEARNING STUDIO</div><h2>Open Lab</h2>
      <p className="muted">Explore research ideas with interactive, simulated tools.</p></div></div>
    <div className="notice safe">Virtual learning only. The culture model uses fictional, relative values and does not show how to grow real organisms. No preparation, incubation, or pathogen handling instructions are provided. Real laboratory work requires approved training, risk assessment, and institutional oversight.</div>

    <section className="panel culture-simulator" aria-labelledby="culture-title">
      <div className="culture-simulator-intro"><div><div className="eyebrow">VIRTUAL MICROBIOLOGY</div><h3 id="culture-title">Culture growth simulator</h3>
        <p>Choose a fictional growth pattern, run the model, and compare how the relative population index changes over observation rounds.</p></div>
        <span className="simulation-badge">SIMULATION</span></div>
      <div className="culture-controls">
        <label htmlFor="culture-scenario">Scenario</label>
        <select id="culture-scenario" value={scenario} onChange={(event) => { setScenario(event.target.value as Scenario); setHasRun(false); }}>
          {Object.entries(cultureScenarios).map(([key, value]) => <option value={key} key={key}>{value.label}</option>)}
        </select>
        <button type="button" onClick={() => setHasRun(true)}>Run virtual simulation</button>
      </div>
      <div className="culture-stages" aria-label="Conceptual culture model stages">
        <div><strong>1 · Start</strong><span>A fictional sample begins in a suitable modeled environment.</span></div><b aria-hidden="true">→</b>
        <div><strong>2 · Change</strong><span>Its relative population may rise, slow, or stay level.</span></div><b aria-hidden="true">→</b>
        <div><strong>3 · Compare</strong><span>Read the curve and discuss what it can and cannot show.</span></div>
      </div>
      {hasRun && <div className="culture-result" aria-live="polite">
        <p className="culture-outcome"><strong>Outcome:</strong> {growth.result}</p>
        <figure className="culture-chart">
          <figcaption>Relative population index · fictional units</figcaption>
          <div className="culture-bars" role="img" aria-label={`Simulated relative population values: ${growth.values.join(", ")}`}>
            {chartPoints.map(({ index, value }) => <div className="culture-bar-column" key={index}>
              <span className="culture-bar-value">{value}</span>
              <div className="culture-bar-track"><div className="culture-bar" style={{ height: `${Math.max(value / maxValue * 100, value ? 4 : 0)}%` }} /></div>
              <span className="culture-round">Round {index}</span>
            </div>)}
          </div>
        </figure>
        <p className="culture-limit">This is an illustrative model, not measured data or a prediction for any real species. It leaves out many biological and environmental factors.</p>
      </div>}
    </section>

    <div className="grid lab-grid">
      <section className="tile lab-workflow"><div className="eyebrow">RESEARCH METHODS</div><h3>RNA-seq workflow explorer</h3>
        <label htmlFor="workflow-stage">Workflow stage</label>
        <select id="workflow-stage" value={selectedStage.id} onChange={(event) => setStageIndex(workflow.findIndex((item) => item.id === event.target.value))}>
          {workflow.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}
        </select>
        <p>{selectedStage.text}</p>
        <div className="workflow-output"><strong>Typical output</strong><span>{selectedStage.output}</span></div>
        <div className="workflow-controls"><button type="button" className="btn alt" disabled={stageIndex === 0} onClick={() => setStageIndex((value) => Math.max(0, value - 1))}>Previous</button><span>Stage {stageIndex + 1} of {workflow.length}</span><button type="button" className="btn alt" disabled={stageIndex === workflow.length - 1} onClick={() => setStageIndex((value) => Math.min(workflow.length - 1, value + 1))}>Next</button></div>
      </section>
      <section className="tile lab-calculator"><div className="eyebrow">SEQUENCE TOOL</div><h3>Sequence composition</h3>
        <p className="muted">Try a short, synthetic DNA or RNA sequence. Whitespace is ignored; do not paste private or sensitive data.</p>
        <label htmlFor="sequence-input">DNA or RNA sequence</label>
        <textarea id="sequence-input" value={sequence} onChange={(event) => setSequence(event.target.value)} maxLength={5000}
          placeholder="For example: AUGCUUACGGAU" />
        <div className="sequence-actions"><button type="button" onClick={analyseSequence}>Calculate composition</button><button type="button" className="btn alt" onClick={clearSequence}>Clear</button></div>
        {sequenceResult && <pre className="lab-result" role="status" aria-live="polite">{sequenceResult}</pre>}
      </section>
    </div>
    <p className="lab-footer-note">The Open Lab is a set of educational models. Simulated results are designed to support discussion, not to plan or perform real laboratory work.</p>
  </main>;
}
