export type Guide = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  audience: string;
  sections: { heading: string; paragraphs?: string[]; bullets?: string[]; steps?: string[] }[];
  sources: { label: string; url: string }[];
  related: { label: string; href: string }[];
};

export const guides: Guide[] = [
  {
    slug: "how-to-read-a-research-paper",
    title: "How to read a biology research paper",
    shortTitle: "Read a research paper",
    description: "A practical, critical-reading approach for biology students: find the question, understand the figures, and judge what the evidence supports.",
    audience: "For students meeting primary research papers for the first time",
    sections: [
      {
        heading: "Start with a question",
        paragraphs: ["Before reading, write down what you need from the paper: a broad overview, evidence for an assignment, or a close understanding of a method. Your goal determines how deeply to read each section.", "A useful first pass is the title, abstract, introduction, figures and captions, then the discussion. Return to the methods and results when you need to check how a finding was produced. This is a flexible route, not a rule: coursework instructions or a research question may call for a different order."],
      },
      {
        heading: "Read the figures as evidence",
        steps: ["Read the figure title and legend. What question is this figure meant to answer?", "Check the axes, units, groups, sample sizes and controls. Work out what is being compared.", "Describe the result in your own words before reading the authors’ interpretation.", "Look for spread or uncertainty, and check whether the statistical test matches the comparison.", "Ask whether the result supports the claim, and what other explanation could fit the data."],
      },
      {
        heading: "Check how the study was done",
        paragraphs: ["The methods help you judge how measurements were made, who or what was studied, and which samples were compared. Look for controls, independent biological replicates, exclusions and the way outcomes were measured. A large number of measurements from one sample does not necessarily mean there were many independent samples.", "Notice the study type too. An experiment can test a specific intervention under its conditions; an observational study can identify patterns but may not show that one factor caused another. The design sets limits on what can be concluded."],
      },
      {
        heading: "Separate result from interpretation",
        bullets: ["Result: what the data show in this study.", "Interpretation: what the authors think the result could mean.", "Limitation: a feature of the design, data or context that narrows the conclusion.", "Next question: what evidence would strengthen, challenge or extend the claim?"],
      },
      {
        heading: "Make a short reading note",
        paragraphs: ["After reading, write four lines: the research question; the main approach; the central result; and one limitation or open question. Add the paper’s citation and a link so you can find it again. If you cannot explain the main figure in plain language, revisit its legend and the relevant methods."],
      },
    ],
    sources: [
      { label: "University of Toronto, OISE: How to Read Academic Articles", url: "https://www.oise.utoronto.ca/skillshub/resources/how-read-academic-articles" },
      { label: "University of Michigan Library: Reading Scholarly Articles", url: "https://guides.lib.umich.edu/c.php?g=1404624&p=10396344" },
    ],
    related: [
      { label: "Explore biology terms in the dictionary", href: "/dictionary" },
      { label: "Browse all student guides", href: "/guides" },
    ],
  },
  {
    slug: "pcr-explained-for-biology-students",
    title: "PCR explained for biology students",
    shortTitle: "PCR explained",
    description: "Understand the purpose of PCR, what its core components do, how the repeated stages amplify a DNA target, and what PCR results can and cannot tell you.",
    audience: "A concept guide; it is not a laboratory protocol",
    sections: [
      {
        heading: "What PCR does",
        paragraphs: ["Polymerase chain reaction (PCR) makes many copies of a selected DNA region from a starting sample. The target is selected by primers: short DNA sequences designed to bind on either side of the region of interest. PCR is used in research and other settings, but the result only answers the question the assay was designed to test."],
      },
      {
        heading: "The main ingredients",
        bullets: ["Template DNA contains the region that may be copied.", "A forward and reverse primer define the boundaries of the target.", "A DNA polymerase builds new DNA strands.", "Nucleotide building blocks are incorporated into the new strands.", "A reaction buffer provides chemical conditions needed for the enzyme."],
      },
      {
        heading: "Three repeating stages",
        steps: ["Denaturation separates the two DNA strands.", "Annealing lets primers bind to matching sequences in the template.", "Extension lets the polymerase copy DNA from the bound primers."],
        paragraphs: ["Repeating these stages increases the amount of target DNA. In an idealized reaction the amount can rise rapidly, but real reactions eventually become less efficient as reagents are used and products accumulate."],
      },
      {
        heading: "PCR readouts are not all the same",
        paragraphs: ["Conventional PCR products are often checked after amplification, for example by separating DNA fragments by size. Quantitative PCR (qPCR) tracks a fluorescent signal during amplification. Reverse-transcription PCR starts from RNA that has first been converted into complementary DNA (cDNA). These names describe different parts of the workflow; check the paper’s methods to see exactly what was measured."],
      },
      {
        heading: "Questions to ask when you see PCR in a paper",
        bullets: ["What biological material was used, and what target was amplified?", "Were positive, negative and appropriate comparison controls included?", "Was the method conventional PCR, qPCR, reverse-transcription PCR, or a combination?", "Does the reported readout support detection, relative comparison or another claim?", "Are primer sequences, validation and analysis details available?"],
      },
    ],
    sources: [
      { label: "NCBI Bookshelf: Polymerase Chain Reaction (StatPearls)", url: "https://www.ncbi.nlm.nih.gov/books/NBK535453/" },
      { label: "NCBI Bookshelf: Polymerase Chain Reaction", url: "https://www.ncbi.nlm.nih.gov/books/NBK589663/" },
    ],
    related: [
      { label: "Look up unfamiliar biology terms", href: "/dictionary" },
      { label: "Ask the science assistant to explain a concept", href: "/science-assistant" },
      { label: "Browse all student guides", href: "/guides" },
    ],
  },
  {
    slug: "your-first-bioinformatics-project",
    title: "Plan your first bioinformatics project",
    shortTitle: "Start a bioinformatics project",
    description: "A beginner-friendly framework for turning a biology question into a small, reproducible analysis using public data and clear documentation.",
    audience: "For learners starting with public biological datasets",
    sections: [
      {
        heading: "Begin with a question you can answer",
        paragraphs: ["Choose a focused question that can be answered with data you can access and understand. For example, compare a clearly defined measurement between two groups in a published dataset. State the organism, tissue or sample type, comparison and outcome before you choose software."],
      },
      {
        heading: "Find a dataset that fits",
        paragraphs: ["NCBI’s Gene Expression Omnibus (GEO) stores and indexes functional genomics datasets and related study information. The Sequence Read Archive (SRA) stores raw high-throughput sequencing data. A dataset being public does not guarantee that it is suitable for every question, so read the study record and original paper first."],
        bullets: ["Check the organism, tissue, treatment or condition, and number of samples.", "Read the sample descriptions and study design; confirm which samples belong to which groups.", "Find the original publication and compare its methods with the data files.", "Check the data use terms and any restrictions before downloading or reusing files."],
      },
      {
        heading: "Write down the analysis before running it",
        steps: ["Record the question and the planned comparison.", "Note where the dataset came from, including its accession and the date you accessed it.", "List the files, software and versions you use.", "Keep a record of filtering, exclusions and parameter choices.", "Save a small summary of what you found and what the data cannot establish."],
      },
      {
        heading: "Keep the first project small and reproducible",
        paragraphs: ["Start by reproducing one result, figure or summary from the paper that introduced the dataset. This checks that you understand the sample labels and the basic processing before you ask a new question. Keep raw files unchanged, separate them from processed data, and make your steps clear enough that another student could follow them."],
      },
      {
        heading: "Be careful about what the result means",
        paragraphs: ["Public datasets were collected for particular purposes and may have small sample sizes, batch differences, missing metadata or other limitations. A pattern in a dataset can motivate a hypothesis, but by itself it may not establish a mechanism or causal relationship. Describe the population and conditions the data represent, and state the limitations plainly."],
      },
    ],
    sources: [
      { label: "NCBI Gene Expression Omnibus (GEO)", url: "https://www.ncbi.nlm.nih.gov/geo/" },
      { label: "NCBI Sequence Read Archive (SRA)", url: "https://www.ncbi.nlm.nih.gov/sra" },
    ],
    related: [
      { label: "Learn how to read the paper behind a dataset", href: "/guides/how-to-read-a-research-paper" },
      { label: "Explore the open lab learning tools", href: "/lab" },
      { label: "Browse all student guides", href: "/guides" },
    ],
  },
];
