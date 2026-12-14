# Catalogue data sources and attribution

Snapshot generated 14 December 2026. Searchable data files are loaded only when a visitor opens the corresponding catalogue group.

## Virus taxonomy

- `ictv-species.json` is derived from the ICTV Master Species List 41 and Virus Metadata Resource MSL41 v1 (29 July 2026).
- The snapshot includes the accepted virus species name, ICTV taxonomic placement, genome composition, exemplar virus, host source, and available GenBank accession.
- Source: [ICTV Master Species List](https://ictv.global/msl) and [ICTV Virus Metadata Resource](https://ictv.global/vmr).
- Unless otherwise noted, ICTV content is under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cite the International Committee on Taxonomy of Viruses (ICTV), MSL41 / VMR MSL41.

## Bacteria, archaea, eukaryotes, fungi and parasites

- The `ncbi-*.json` files contain selected named species records from NCBI Taxonomy, retrieved 14 December 2026.
- Each record contains a taxonomic identifier, scientific name, rank, lineage, and link to its NCBI Taxonomy record. These are selected samples, not complete domain inventories.
- Source: [NCBI Taxonomy Browser](https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/). NCBI notes that its taxonomy is not an authoritative nomenclature source.

## Rare-disease index

- `rare-diseases.json` merges 15,512 GARD-listed names and synonyms from the September 2026 list with 11,645 clinical entities from the Orphanet Nomenclature Pack 2026. Matching names are combined into 19,393 index records; Orphanet definitions are included where present (7,052 records).
- Records preserve GARD identifiers and links, ORPHAcodes and links, synonyms, and Orphanet definitions. The Orphanet nomenclature includes groups, disorders, and subtypes; it is not only a list of distinct diseases.
- GARD source: [NIH Genetic and Rare Diseases Information Center](https://rarediseases.info.nih.gov/diseases/pages/130/artificial-intelligence-and-rare-diseases). GARD states that some rare diseases may not be represented on its site/list.
- Orphanet source: [ORPHAcodes nomenclature pack](https://www.orphacode.org/pack-nomenclature/). Orphanet data are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Attribute “Orphanet: an online rare disease and orphan drug data base.”
- The combined index is broad, but should not be described as a guarantee that every condition used worldwide is present. Follow the source links for current information. Site summaries are educational and are not medical advice.

## Images

CDC Public Health Image Library (PHIL) images included in `../dictionary-images/` are public domain and are credited in the dictionary cards and at the source records:

- PHIL 23640 — SARS-CoV-2; CDC / Cynthia S. Goldsmith and A. Tamin.
- PHIL 3904 — *Giardia* trophozoite; CDC / Dr. Mae Melvin.
- PHIL 29451 — *Plasmodium falciparum* life-cycle illustration; CDC / G.H. Turner.
- PHIL 7830 — *Entamoeba histolytica* trophozoite; CDC / DPDx, Melanie Moser.
- PHIL 11820 — *Trypanosoma brucei*; CDC / Blaine Mathison.
- PHIL 24027 — *Candida albicans*; CDC / Sherry A. Brinkman.

The photos and diagrams are representative references and are not diagnostic images. CDC asks users to credit CDC, the known contributor, and PHIL as the source.
