import content from "@/assets/content/prospectus.json";

export type ProspectusBlock =
  | { type: "paragraph"; text: string }
  | { type: "bullets"; heading?: string; items: string[] }
  | { type: "definitions"; items: { term: string; text: string }[] }
  | { type: "table"; columns: string[]; rows: string[][] };

export interface ProspectusSection {
  id: string;
  title: string;
  blocks: ProspectusBlock[];
}

export const PROSPECTUS_TITLE = content.title;
export const PROSPECTUS_TAGLINE = content.tagline;
export const PROSPECTUS_MOTTO = content.motto;
export const PROSPECTUS_OVERVIEW: { label: string; value: string }[] = content.overview;
export const PROSPECTUS_SECTIONS = content.sections as ProspectusSection[];
