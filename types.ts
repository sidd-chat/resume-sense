
export type ResumeVariant = 'service_company' | 'startup' | 'product_company';
export type ResumeTemplate = 'template_modern' | 'template_classic' | 'template_minimal';

export interface SectionAnalysis {
  section_name: string;
  context: string;
  issue: string;
  improvement: string;
  severity: 'low' | 'medium' | 'high';
}

export interface NewResumeAnalysis {
  score: number;
  confidence_meter: {
    label: string;
    explanation: string;
  };
  sections: SectionAnalysis[];
  ats_insights: {
    missing_keywords: string[];
    overused_keywords: string[];
  };
  interview_signals: string[]; // Added for interview prep
}

export interface ExtractedBullets {
  sections: Array<{
    section_name: string;
    bullets: string[];
  }>;
}

export interface VariantGuidance {
  focus_more_on: string[];
  de_emphasize: string[];
  rewrite_suggestions: string[];
}

export interface ExportResumeContent {
  template: ResumeTemplate;
  resume_content: {
    header: {
      name: string;
      title: string;
      contact: string;
    };
    summary: string;
    sections: Array<{
      section_name: string;
      items: Array<{
        title: string;
        subtitle: string;
        date_range: string;
        bullets: string[];
      }>;
    }>;
    skills: string[];
  };
}

export const TARGET_ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data / ML"
];

export const VARIANTS: Record<ResumeVariant, string> = {
  service_company: "Service Company (e.g. TCS, Infosys)",
  startup: "Early Stage Startup",
  product_company: "Product Company (e.g. Google, Atlassian)"
};
