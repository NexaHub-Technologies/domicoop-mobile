import content from "@/assets/content/guidelines.json";

export interface Guideline {
  id: string;
  title: string;
  text: string;
}

export interface GuidelineSection {
  id: number;
  title: string;
  data: Guideline[];
}

export const GUIDELINES_OFFICE_ADDRESS = content.officeAddress;
export const GUIDELINE_SECTIONS: GuidelineSection[] = content.sections;
export const GUIDELINES: Guideline[] = GUIDELINE_SECTIONS.flatMap((s) => s.data);
export const GUIDELINE_HIGHLIGHTS: Guideline[] = content.highlights;
